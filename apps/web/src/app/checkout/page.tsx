"use client";

import { useCartStore } from '@/store/cartStore';
import { Button } from '@/components/ui/button';
import { CreditCard, Truck, User, ArrowLeft, ShieldCheck, CheckCircle2, Printer, Download, ShoppingBag, QrCode } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const checkoutSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(10, "10-digit mobile number is required"),
  address: z.string().min(5, "Door number and street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pinCode: z.string().min(6, "Valid 6-digit PIN code is required"),
  payment: z.enum(["phonepe", "cod"]),
});
type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { items, getCartTotal, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const subtotal = mounted ? getCartTotal() : 0;
  const shipping = 0; // Free shipping
  const total = subtotal + shipping;
  const displayItems = mounted ? items : [];

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: session?.user?.email || '',
      phone: '',
      address: '',
      city: '',
      state: 'Tamil Nadu',
      pinCode: '',
      payment: 'phonepe'
    }
  });
  const { register, handleSubmit, formState: { errors: formErrors }, setValue, watch } = form;
  const formData = watch();
  
  const [loading, setLoading] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);

  // Handle PhonePe redirect callback (?phonepeOrderId=...)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const phonepeOrderId = params.get('phonepeOrderId');
    if (!phonepeOrderId) return;

    const pendingStr = localStorage.getItem('drwell_pending_phonepe_order');
    if (!pendingStr) return;

    let pending: any = null;
    try {
      pending = JSON.parse(pendingStr);
    } catch {
      return;
    }

    setLoading(true);
    fetch(`/api/phonepe/status?merchantOrderId=${encodeURIComponent(phonepeOrderId)}`)
      .then((res) => res.json())
      .then(async (statusData) => {
        window.history.replaceState(null, '', '/checkout');
        if (statusData.success) {
          const finalPayload = {
            ...pending.baseOrderPayload,
            paymentStatus: 'paid',
            paymentRef: statusData.transactionId,
            paymentGateway: 'phonepe',
            paymentMethod: 'phonepe',
          };
          const res = await fetch('/api/orders', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(pending.token ? { Authorization: `Bearer ${pending.token}` } : {}),
            },
            body: JSON.stringify(finalPayload),
          });
          const createdOrderObj = res.ok
            ? await res.json()
            : { ...finalPayload, _id: phonepeOrderId, createdAt: new Date().toISOString() };
          setConfirmedOrder({
            ...createdOrderObj,
            total: createdOrderObj.total || createdOrderObj.totalPrice || pending.total,
            totalPrice: createdOrderObj.totalPrice || createdOrderObj.total || pending.total,
            items: createdOrderObj.items || createdOrderObj.orderItems || finalPayload.orderItems,
          });
          saveOrderToAccountHistory(phonepeOrderId, pending.items, pending.total, pending.formData);
          localStorage.removeItem('drwell_pending_phonepe_order');
          clearCart();
        } else {
          localStorage.removeItem('drwell_pending_phonepe_order');
          alert(
            statusData.state === 'PENDING'
              ? 'Your PhonePe payment is still pending. Please check Order History shortly.'
              : 'PhonePe payment failed or was cancelled. Please try again.'
          );
        }
      })
      .catch((err) => {
        console.error('PhonePe status verification error:', err);
        alert('Could not verify PhonePe payment status. Please contact support.');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let fName = '';
    let lName = '';
    let emailStr = session?.user?.email || '';
    let phoneStr = '';
    let addrStr = '';
    let cityStr = '';
    let stateStr = 'Tamil Nadu';
    let pinStr = '';

    // Check user-specific saved profile in localStorage
    try {
      const userEmail = session?.user?.email;
      const userKey = userEmail ? `drwell_user_profile_${userEmail}` : null;
      const savedProfileStr = (userKey && localStorage.getItem(userKey)) || localStorage.getItem('drwell_user_profile');
      if (savedProfileStr) {
        const prof = JSON.parse(savedProfileStr);
        if (prof.fullName && !['VIP Customer', 'Rajesh Sharma', 'Dinesh Murugan', 'Dinesh', 'testing Murugan'].includes(prof.fullName.trim())) {
          const parts = prof.fullName.trim().split(' ');
          fName = parts[0] || '';
          lName = parts.slice(1).join(' ') || '';
        }
        if (prof.email) emailStr = prof.email;
        if (prof.phone && !['+91 93429 22044', '+91 9843240703', '9843240703', '9342922044'].includes(prof.phone.trim())) {
          phoneStr = prof.phone;
        }
      }
    } catch (e) {}

    // Check user session name
    if (!fName && session?.user?.name && !['VIP Customer', 'Rajesh Sharma', 'Dinesh Murugan', 'Dinesh'].includes(session.user.name.trim())) {
      const parts = session.user.name.trim().split(' ');
      fName = parts[0] || '';
      lName = parts.slice(1).join(' ') || '';
    }

    // Check saved addresses
    try {
      const savedAddrsStr = localStorage.getItem('drwell_user_addresses');
      if (savedAddrsStr) {
        const addrs = JSON.parse(savedAddrsStr);
        if (Array.isArray(addrs)) {
          setSavedAddresses(addrs);
          if (addrs.length > 0) {
            const defAddr = addrs.find((a: any) => a.isDefault) || addrs[0];
            if (defAddr) {
              if (defAddr.street) addrStr = defAddr.street;
              if (defAddr.city) cityStr = defAddr.city;
              if (defAddr.state) stateStr = defAddr.state;
              if (defAddr.pincode) pinStr = defAddr.pincode;
              if (!phoneStr && defAddr.phone && !['+91 93429 22044', '+91 9843240703', '9843240703'].includes(defAddr.phone.trim())) {
                phoneStr = defAddr.phone;
              }
            }
          }
        }
      }
    } catch (e) {}

    // Attempt to read real profile and addresses from API
    if (session?.user?.email) {
      fetch('/api/users/profile')
        .then(res => res.json())
        .then(dbData => {
          if (dbData) {
            if (dbData.name && !['VIP Customer', 'Rajesh Sharma', 'Dinesh Murugan', 'Dinesh'].includes(dbData.name.trim())) {
              const parts = dbData.name.trim().split(' ');
              if (parts[0] && !formData.firstName) setValue('firstName', parts[0]);
              if (parts.slice(1).join(' ') && !formData.lastName) setValue('lastName', parts.slice(1).join(' '));
            }
            if (dbData.phone && !['+91 93429 22044', '+91 9843240703', '9843240703', '9342922044'].includes(dbData.phone.trim())) {
              if (!formData.phone) setValue('phone', dbData.phone);
            }
            if (dbData.addresses && Array.isArray(dbData.addresses) && dbData.addresses.length > 0) {
              setSavedAddresses(dbData.addresses);
              const defAddr = dbData.addresses.find((a: any) => a.isDefault) || dbData.addresses[0];
              if (defAddr) {
                if (defAddr.street && !formData.address) setValue('address', defAddr.street);
                if (defAddr.city && !formData.city) setValue('city', defAddr.city);
                if (defAddr.state && !formData.state) setValue('state', defAddr.state);
                if (defAddr.pincode && !formData.pinCode) setValue('pinCode', defAddr.pincode);
                if (defAddr.phone && !['+91 93429 22044', '+91 9843240703', '9843240703'].includes(defAddr.phone.trim())) {
                  if (!formData.phone) setValue('phone', defAddr.phone);
                }
              }
            }
          }
        })
        .catch(() => {});
    }

    if (fName && !formData.firstName) setValue('firstName', fName);
    if (lName && !formData.lastName) setValue('lastName', lName);
    if (emailStr && !formData.email) setValue('email', emailStr);
    if (phoneStr && !formData.phone) setValue('phone', phoneStr);
    if (addrStr && !formData.address) setValue('address', addrStr);
    if (cityStr && !formData.city) setValue('city', cityStr);
    if (stateStr && !formData.state) setValue('state', stateStr);
    if (pinStr && !formData.pinCode) setValue('pinCode', pinStr);
  }, [session, setValue]);

  const handleSelectSavedAddress = (addr: any) => {
    let fName = formData.firstName;
    let lName = formData.lastName;
    if (addr.name && !['VIP Customer', 'Rajesh Sharma', 'Dinesh Murugan', 'Dinesh'].includes(addr.name.trim())) {
      const parts = addr.name.trim().split(' ');
      fName = parts[0] || fName;
      lName = parts.slice(1).join(' ') || lName;
    }
    if (fName) setValue('firstName', fName);
    if (lName) setValue('lastName', lName);
    setValue('address', addr.street || addr.address || '');
    setValue('city', addr.city || '');
    setValue('state', addr.state || 'Tamil Nadu');
    setValue('pinCode', addr.pincode || addr.postalCode || '');
    if (addr.phone && !['+91 9843240703', '+91 93429 22044', '9843240703', '9342922044'].includes(addr.phone.trim())) {
      setValue('phone', addr.phone);
    }
  };

  const saveOrderToAccountHistory = (ordNum: string, orderItems: any[], orderTotal: number, form: any) => {
    try {
      const existingOrders = JSON.parse(localStorage.getItem('drwell_user_orders') || '[]');
      const isCod = form.payment === 'cod';
      const advance = isCod ? (form.advanceAmount || 0) : orderTotal;
      const balance = isCod ? Math.max(0, orderTotal - advance) : 0;
      const custFullName = `${form.firstName || ''} ${form.lastName || ''}`.trim();

      const newOrderObj = {
        id: ordNum.replace('DRWELL-ORD-', 'DW-'),
        orderNumber: ordNum,
        rawNumber: ordNum,
        date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }),
        createdAt: new Date().toISOString(),
        total: orderTotal,
        totalPrice: orderTotal,
        subtotal: orderTotal,
        advanceAmount: advance,
        balanceAmount: balance,
        status: 'In Transit — Processing Dispatch',
        orderStatus: 'Processing',
        statusColor: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300',
        customerName: custFullName,
        customerPhone: form.phone || '',
        customerEmail: form.email || '',
        shippingAddress: {
          firstName: form.firstName,
          lastName: form.lastName,
          name: custFullName,
          street: form.address,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pinCode,
          postalCode: form.pinCode,
          phone: form.phone,
          email: form.email,
          country: 'India'
        },
        courier: 'Blue Dart Express',
        trackingId: '',
        itemTitle: orderItems[0]?.name || 'Dr.Well Care Orthopaedic Series',
        size: orderItems[0]?.size || orderItems[0]?.dimensions || orderItems[0]?.variantSku || 'Standard Size',
        qty: orderItems.reduce((sum: number, i: any) => sum + (i.qty || 1), 0),
        items: orderItems,
        orderItems: orderItems,
        payment: isCod ? 'Cash on Delivery (COD) / Pay at Doorstep' : 'UPI / Online Paid (100% Secured)',
        paymentMethod: isCod ? 'COD' : 'ONLINE',
        isPaid: !isCod,
        warrantyId: `WAR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        steps: [
          { label: 'Order Confirmed', time: 'Just now', done: true },
          { label: 'Manufactured & QC Passed', time: 'Pending QC', done: false },
          { label: 'Dispatched via BlueDart Express', time: 'Pending Dispatch', done: false },
          { label: 'Out for Delivery (Local Hub)', time: 'Expected Soon', done: false },
        ]
      };
      localStorage.setItem('drwell_user_orders', JSON.stringify([newOrderObj, ...existingOrders]));

      const existingAddrs = JSON.parse(localStorage.getItem('drwell_user_addresses') || '[]');
      const newAddrObj = {
        id: `addr-${Date.now()}`,
        tag: 'Home',
        name: `${form.firstName} ${form.lastName || ''}`.trim(),
        street: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pinCode,
        phone: form.phone,
        isDefault: true
      };
      const addrExists = existingAddrs.some((a: any) => a.street?.toLowerCase() === form.address?.toLowerCase() && a.pincode === form.pinCode);
      if (!addrExists && form.address && form.pinCode) {
        const updatedAddrs = [newAddrObj, ...existingAddrs.map((a: any) => ({ ...a, isDefault: false }))];
        localStorage.setItem('drwell_user_addresses', JSON.stringify(updatedAddrs));
      }

      const userEmail = session?.user?.email;
      const userKey = userEmail ? `drwell_user_profile_${userEmail}` : null;
      const existingProfStr = (userKey && localStorage.getItem(userKey)) || localStorage.getItem('drwell_user_profile');
      if (existingProfStr) {
        const prof = JSON.parse(existingProfStr);
        prof.fullName = `${form.firstName} ${form.lastName || ''}`.trim() || prof.fullName;
        if (form.phone) prof.phone = form.phone;
        if (userKey) localStorage.setItem(userKey, JSON.stringify(prof));
        localStorage.setItem('drwell_user_profile', JSON.stringify(prof));
      } else if (session?.user?.email) {
        const newProf = {
          fullName: `${form.firstName} ${form.lastName || ''}`.trim(),
          email: session.user.email,
          phone: form.phone || '',
          dob: '',
          gender: 'Not Specified',
          firmnessPref: 'Medium Firm (7/10) — Recommended',
          sleepPosition: 'Side & Back Sleeper',
          backPainRelief: 'Lumbar Spine Orthopaedic Support',
        };
        if (userKey) localStorage.setItem(userKey, JSON.stringify(newProf));
        localStorage.setItem('drwell_user_profile', JSON.stringify(newProf));
      }
    } catch (e) {
      console.error('Failed to save order to localStorage:', e);
    }
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (!session) {
      alert('Please login or create an account first to complete your purchase!');
      router.push('/login?callbackUrl=/checkout');
      return;
    }
    if (items.length === 0) return alert('Your cart is empty');

    setLoading(true);
    const orderNumber = `DRWELL-ORD-${Date.now().toString().slice(-6)}`;
    const token = (session as any)?.accessToken;

    const baseOrderPayload = {
      orderNumber,
      orderItems: items.map(i => ({
        productId: i.id,
        name: i.name,
        variantSku: i.size,
        color: i.color || 'White',
        qty: i.qty,
        price: i.price,
        image: i.image
      })),
      customerName: `${data.firstName} ${data.lastName || ''}`.trim(),
      customerEmail: data.email || session?.user?.email || 'guest@drwellcare.com',
      customerPhone: data.phone,
      shippingAddress: {
        address: data.address,
        city: data.city,
        state: data.state,
        postalCode: data.pinCode,
        country: 'India'
      },
      paymentMethod: data.payment,
      itemsPrice: subtotal,
      taxPrice: Math.round(subtotal * 0.18),
      shippingPrice: shipping,
      totalPrice: total,
    };

    const finalizeOrder = async (paidData?: any) => {
      try {
        const finalPayload = paidData ? { ...baseOrderPayload, ...paidData } : baseOrderPayload;
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: JSON.stringify(finalPayload)
        });

        const createdOrderObj = res.ok ? await res.json() : { ...finalPayload, _id: orderNumber, createdAt: new Date().toISOString() };
        const safeOrder = {
          ...createdOrderObj,
          total: createdOrderObj.total || createdOrderObj.totalPrice || total,
          totalPrice: createdOrderObj.totalPrice || createdOrderObj.total || total,
          items: createdOrderObj.items || createdOrderObj.orderItems || baseOrderPayload.orderItems,
        };
        setConfirmedOrder(safeOrder);
        saveOrderToAccountHistory(orderNumber, items, total, data);
        if (session?.user?.email) {
          fetch('/api/users/profile', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify({
              name: `${data.firstName} ${data.lastName || ''}`.trim(),
              phone: data.phone,
            })
          }).catch(() => {});
        }
        clearCart();
      } catch (err) {
        console.error('Finalize order error:', err);
        setConfirmedOrder({ ...baseOrderPayload, _id: orderNumber, createdAt: new Date().toISOString() });
        saveOrderToAccountHistory(orderNumber, items, total, data);
        clearCart();
      } finally {
        setLoading(false);
      }
    };

    // --- PHONEPE PAYMENT FLOW ---
    if (data.payment === 'phonepe') {
      try {
        localStorage.setItem(
          'drwell_pending_phonepe_order',
          JSON.stringify({ baseOrderPayload, items, total, formData: data, token })
        );

        const redirectUrl = `${window.location.origin}/checkout?phonepeOrderId=${encodeURIComponent(orderNumber)}`;
        const createRes = await fetch('/api/phonepe/create-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: total,
            merchantOrderId: orderNumber,
            redirectUrl,
          }),
        });

        const phonepeData = await createRes.json();
        if (!createRes.ok || !phonepeData.redirectUrl) {
          localStorage.removeItem('drwell_pending_phonepe_order');
          alert('Failed to initiate PhonePe payment: ' + (phonepeData.message || 'Server error'));
          setLoading(false);
          return;
        }

        window.location.href = phonepeData.redirectUrl;
      } catch (err: any) {
        console.error('PhonePe init error:', err);
        localStorage.removeItem('drwell_pending_phonepe_order');
        alert('Could not start PhonePe payment gateway: ' + err.message);
        setLoading(false);
      }
    } else {
      // --- CASH ON DELIVERY FLOW ---
      await finalizeOrder({
        paymentStatus: 'cod',
        paymentMethod: 'cod',
      });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 font-body relative">
      
      {/* ORDER CONFIRMATION & INVOICE MODAL */}
      {confirmedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            
            {/* Header */}
            <div className="text-center pb-6 border-b border-slate-100 relative">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
                <CheckCircle2 className="w-10 h-10 animate-bounce" />
              </div>
              <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Order Confirmed
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1A2A] mt-2 font-heading">
                Thank You For Your Order!
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tax Invoice & Order Receipt • Dr.Well Care Mattress
              </p>
            </div>

            {/* Invoice Summary Details */}
            <div className="py-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl text-xs sm:text-sm">
                <div>
                  <span className="text-slate-400 font-medium block">Order Number</span>
                  <span className="font-mono font-bold text-[#0682E4]">{confirmedOrder.orderNumber || confirmedOrder._id}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Date & Time</span>
                  <span className="font-medium text-[#0B1A2A]">{new Date(confirmedOrder.createdAt || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Payment Method</span>
                  <span className="font-bold uppercase text-[#0B1A2A]">{confirmedOrder.paymentMethod}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Payment Status</span>
                  <span className="font-bold text-emerald-600">
                    {confirmedOrder.paymentMethod === 'cod' ? 'Pay Cash/UPI on Delivery' : 'Paid / Authorized (100% Secured)'}
                  </span>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="bg-slate-50 p-4 rounded-2xl text-xs sm:text-sm">
                <span className="text-slate-400 font-medium block mb-1">Delivering To</span>
                <span className="font-bold text-[#0B1A2A] block">{confirmedOrder.customerName} ({confirmedOrder.customerPhone})</span>
                <span className="text-slate-600 block">{confirmedOrder.shippingAddress?.address}, {confirmedOrder.shippingAddress?.city}, {confirmedOrder.shippingAddress?.state} - {confirmedOrder.shippingAddress?.postalCode}</span>
              </div>

              {/* Itemized Table */}
              <div className="border border-slate-100 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                    <tr>
                      <th className="p-3">Item</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(confirmedOrder.orderItems || confirmedOrder.items || []).map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3">
                          <span className="font-bold text-[#0B1A2A] block">{item.name || item.productId}</span>
                          <span className="text-[11px] text-slate-400 block">{item.variantSku || item.size}</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0B1A2A] text-white text-[10px] font-bold mt-1">
                            <span className={`w-2 h-2 rounded-full border border-white/20 ${
                              (item.color || 'White') === 'Blue' ? 'bg-[#0682E4]' : (item.color || 'White') === 'Gray' ? 'bg-slate-400' : 'bg-white'
                            }`} />
                            Color: {item.color || 'White'}
                          </span>
                        </td>
                        <td className="p-3 text-center font-bold">{item.qty}</td>
                        <td className="p-3 text-right font-mono font-bold">₹{(item.price * item.qty).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Total Calculation */}
              {(() => {
                const displayTotal =
                  Number(confirmedOrder.total) ||
                  Number(confirmedOrder.totalPrice) ||
                  (confirmedOrder.orderItems || confirmedOrder.items || []).reduce(
                    (sum: number, it: any) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1),
                    0
                  ) ||
                  0;
                return (
                  <div className="bg-[#0B1A2A] text-white p-4 rounded-2xl flex justify-between items-center font-bold text-base sm:text-lg">
                    <span>{confirmedOrder.paymentMethod === 'cod' ? 'Total Amount to Pay on Delivery:' : 'Total Amount Paid:'}</span>
                    <span className="font-mono text-[#7cb93e] text-xl">₹{displayTotal.toLocaleString('en-IN')}</span>
                  </div>
                );
              })()}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                onClick={() => window.print()}
                variant="outline"
                className="flex-1 rounded-2xl py-3 border-slate-200 text-slate-700 font-bold flex items-center justify-center gap-2 hover:bg-slate-50"
              >
                <Printer className="w-4 h-4 text-[#0682E4]" /> Print Receipt
              </Button>
              <Button
                onClick={() => router.push('/')}
                className="flex-1 rounded-2xl py-3 bg-[#0682E4] hover:bg-[#0682E4]/90 text-white font-bold flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Continue Shopping
              </Button>
            </div>

          </div>
        </div>
      )}

      <div className="container mx-auto px-4 max-w-6xl grid lg:grid-cols-3 gap-8">
        
        {/* Checkout Form - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="flex items-center gap-2 text-slate-500">
            <Link href="/collections" className="hover:text-[#0682E4] flex items-center gap-1 font-medium text-sm">
              <ArrowLeft className="h-4 w-4" /> Back to Store
            </Link>
          </div>

          {!session && (
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white p-6 rounded-3xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl shrink-0">
                  🔒
                </div>
                <div>
                  <h3 className="font-heading font-black text-lg">Account Login Required for Checkout</h3>
                  <p className="text-xs text-white/90">Please sign in or create a free account to complete your purchase, receive live dispatch updates, and activate your 10-year warranty.</p>
                </div>
              </div>
              <Button onClick={() => router.push('/login?callbackUrl=/checkout')} className="bg-[#0B1A2A] hover:bg-[#162a42] text-white font-extrabold px-6 py-3 rounded-xl shadow-lg shrink-0">
                Sign In / Register Now
              </Button>
            </div>
          )}

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-extrabold text-[#0B1A2A] mb-6 flex items-center gap-3">
              <User className="h-5 w-5 text-[#0682E4]" />
              1. Contact Information
            </h2>
            {session && (
              <div className="mb-6 p-4 bg-emerald-50/90 border border-emerald-200 rounded-2xl flex items-center justify-between gap-3 text-emerald-950 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-3 w-3 relative shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <p className="text-xs sm:text-sm font-medium">
                    <span className="font-extrabold">Logged in as {formData.firstName ? `${formData.firstName} ${formData.lastName || ''}`.trim() : (session.user?.name || session.user?.email || 'VIP Member')}</span> — Please enter your delivery details below.
                  </p>
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">First Name *</label>
                <input {...register("firstName")} type="text" placeholder="Enter your first name" className={`w-full border ${formErrors.firstName ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.firstName && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.firstName.message}</span>}
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Last Name *</label>
                <input {...register("lastName")} type="text" placeholder="Enter your last name" className={`w-full border ${formErrors.lastName ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.lastName && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.lastName.message}</span>}
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Email Address *</label>
                <input {...register("email")} type="email" placeholder="Enter your email address" className={`w-full border ${formErrors.email ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.email && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.email.message}</span>}
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Phone Number (For Delivery Updates) *</label>
                <input {...register("phone")} type="tel" placeholder="Enter your mobile number" className={`w-full border ${formErrors.phone ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.phone && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.phone.message}</span>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-extrabold text-[#0B1A2A] mb-6 flex items-center gap-3">
              <Truck className="h-5 w-5 text-[#0682E4]" />
              2. Shipping Address
            </h2>
            {savedAddresses.length > 0 && (
              <div className="mb-6 p-4 bg-blue-50/80 border border-blue-200 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-extrabold text-[#0B1A2A] uppercase tracking-wider flex items-center gap-1.5">
                    ⚡ Quick Select Saved Address ({savedAddresses.length} Found)
                  </span>
                  <span className="text-[11px] text-[#0682E4] font-bold">100% Synced from Account</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {savedAddresses.map((addr, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`text-left p-3.5 rounded-xl border transition-all ${
                        formData.address === addr.street && formData.pinCode === addr.pincode
                          ? 'bg-[#0682E4] text-white border-[#0682E4] shadow-md ring-2 ring-[#0682E4]/20'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#0682E4] hover:bg-white shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-xs">{addr.tag || 'Address'} {addr.isDefault ? '⭐ Default' : ''}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          formData.address === addr.street ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {formData.address === addr.street ? 'Selected' : 'Click to Use'}
                        </span>
                      </div>
                      <div className={`text-xs leading-relaxed line-clamp-1 ${formData.address === addr.street ? 'text-white/90 font-medium' : 'text-slate-500'}`}>
                        {addr.street}, {addr.city} — {addr.pincode}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Door / House No. & Street Address *</label>
                <input {...register("address")} type="text" placeholder="Enter your house / flat no. and street address" className={`w-full border ${formErrors.address ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.address && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.address.message}</span>}
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">City *</label>
                <input {...register("city")} type="text" placeholder="Enter your city" className={`w-full border ${formErrors.city ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.city && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.city.message}</span>}
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">State</label>
                <select {...register("state")} className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none bg-white">
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Delhi">Delhi</option>
                </select>
                {formErrors.state && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.state.message}</span>}
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">PIN Code *</label>
                <input {...register("pinCode")} type="text" placeholder="Enter your 6-digit PIN code" className={`w-full border ${formErrors.pinCode ? 'border-red-500 ring-2 ring-red-500/20' : 'border-slate-200'} rounded-xl p-3 text-sm focus:ring-2 focus:ring-[#0682E4] outline-none`} />
                {formErrors.pinCode && <span className="text-red-500 text-xs font-semibold mt-1 block">{formErrors.pinCode.message}</span>}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-extrabold text-[#0B1A2A] mb-6 flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-[#0682E4]" />
              3. Select Payment Gateway
            </h2>
            
            <div className="space-y-3">
              <label className={`flex items-center gap-4 p-4 border rounded-2xl cursor-pointer transition-all ${formData.payment === 'phonepe' ? 'border-[#0682E4] bg-[#0682E4]/5 ring-1 ring-[#0682E4]' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input {...register("payment")} type="radio" value="phonepe" className="text-[#0682E4] focus:ring-[#0682E4] h-5 w-5" />
                <div className="flex-grow">
                  <span className="font-extrabold text-[#0B1A2A] text-sm block">PhonePe / UPI / Credit &amp; Debit Cards / NetBanking</span>
                  <span className="text-xs text-slate-500">Instant 256-bit SSL encrypted online payment via PhonePe</span>
                </div>
                <QrCode className="w-6 h-6 text-[#0682E4] shrink-0" />
              </label>

              <label className={`flex items-center gap-4 p-4 border rounded-2xl cursor-pointer transition-all ${formData.payment === 'cod' ? 'border-[#0682E4] bg-[#0682E4]/5 ring-1 ring-[#0682E4]' : 'border-slate-200 hover:bg-slate-50'}`}>
                <input {...register("payment")} type="radio" value="cod" className="text-[#0682E4] focus:ring-[#0682E4] h-5 w-5" />
                <div className="flex-grow">
                  <span className="font-extrabold text-[#0B1A2A] text-sm block">Cash on Delivery (COD) / Pay at Doorstep</span>
                  <span className="text-xs text-slate-500">Pay cash or UPI directly to our delivery agent when your mattress arrives</span>
                </div>
                <Truck className="w-6 h-6 text-[#7cb93e] shrink-0" />
              </label>
            </div>
          </div>

        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8 sticky top-24">
            <h2 className="font-heading text-xl font-extrabold text-[#0B1A2A] mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {displayItems.length === 0 ? (
                <p className="text-slate-400 text-sm">Your cart is empty.</p>
              ) : displayItems.map((item) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <Image src={item.image} alt={item.name} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover" />
                    <span className="absolute -top-1 -right-1 bg-[#0B1A2A] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                      {item.qty}
                    </span>
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-bold text-xs text-[#0B1A2A] line-clamp-1">{item.name}</h4>
                    <p className="text-[11px] text-slate-400">{item.size}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[11px] text-slate-500 font-semibold">Color:</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0B1A2A] text-white text-[10px] font-bold shadow-xs">
                        <span className={`w-2 h-2 rounded-full border border-white/20 ${
                          (item.color || 'White') === 'Blue' ? 'bg-[#0682E4]' : (item.color || 'White') === 'Gray' ? 'bg-slate-400' : 'bg-white'
                        }`} />
                        {item.color || 'White'}
                      </span>
                    </div>
                    <p className="font-mono text-xs font-extrabold text-[#0682E4] mt-1">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2 mb-6 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="text-emerald-600 font-bold uppercase text-xs">FREE</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#0B1A2A] border-t border-slate-100 pt-3 mt-2">
                <span>Total Amount</span>
                <span className="font-mono text-[#0682E4]">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <Button 
              type="button"
              onClick={handleSubmit(onSubmit)} 
              disabled={loading || displayItems.length === 0} 
              className="w-full bg-[#0B1A2A] hover:bg-[#16273B] text-white rounded-2xl py-4 text-base font-bold shadow-lg transition-transform hover:-translate-y-0.5"
            >
              {loading ? 'Processing Order...' : `Place Order (₹${total.toLocaleString('en-IN')})`}
            </Button>
            
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              10-Year Manufacturer Warranty Guarantee Included
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}

