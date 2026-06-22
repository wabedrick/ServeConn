import { useFlutterwave, closePaymentModal } from 'flutterwave-react-v3';
import { CreditCard, Loader2 } from 'lucide-react';
import { useState } from 'react';
import api from '../lib/axios';

interface PaymentButtonProps {
    bookingId: number;
    amount: number;
    currency: string;
    customer: {
        email: string;
        name: string;
        phone?: string;
    };
    onSuccess: (booking: any) => void;
}

export const PaymentButton = ({ bookingId, amount, currency, customer, onSuccess }: PaymentButtonProps) => {
    const [isVerifying, setIsVerifying] = useState(false);

    // Use a public key from env
    const publicKey = import.meta.env.VITE_FLW_PUBLIC_KEY;

    const config = {
        public_key: publicKey,
        tx_ref: `tx_${bookingId}_${Date.now()}`,
        amount,
        currency,
        payment_options: 'card,mobilemoney,ussd',
        customer: {
            email: customer.email,
            phone_number: customer.phone || '',
            name: customer.name,
        },
        customizations: {
            title: 'Service Booking Payment',
            description: `Payment for booking #${bookingId}`,
            logo: 'https://st2.depositphotos.com/4403291/7418/v/450/depositphotos_74189661-stock-illustration-online-shop-log.jpg',
        },
    };

    const handleFlutterwavePayment = useFlutterwave(config);

    const verifyPayment = async (response: any) => {
        setIsVerifying(true);
        try {
            // Call backend to verify
            const verificationRes = await api.post(`/bookings/${bookingId}/verify-payment`, {
                transaction_id: response.transaction_id,
            });

            onSuccess(verificationRes.data.data);
            closePaymentModal();
        } catch (error) {
            console.error('Payment verification failed:', error);
            alert('Payment verification failed. Please contact support.');
        } finally {
            setIsVerifying(false);
        }
    };

    if (!publicKey) {
        console.error('Flutterwave Public Key missing in environment variables');
        return <p className="text-red-500 text-xs">Payment Config Error</p>;
    }

    return (
        <button
            onClick={() => {
                handleFlutterwavePayment({
                    callback: (response) => {
                        console.log(response);
                        if (response.status === "successful") {
                            verifyPayment(response);
                        } else {
                            closePaymentModal();
                        }
                    },
                    onClose: () => { },
                });
            }}
            disabled={isVerifying}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-600/15"
        >
            {isVerifying ? (
                <> <Loader2 className="w-4 h-4 animate-spin" /> Verifying... </>
            ) : (
                <> <CreditCard className="w-4 h-4" /> Pay Now </>
            )}
        </button>
    );
};
