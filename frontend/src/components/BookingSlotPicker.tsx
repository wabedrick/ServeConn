import { useEffect, useState } from 'react';
import api from '../lib/axios';
import { Loader2, Calendar, Clock } from 'lucide-react';

interface BookingSlotPickerProps {
    providerId: number;
    onSlotSelect: (date: Date) => void;
}

interface Availability {
    day_of_week: number;
    start_time: string;
    end_time: string;
}

export const BookingSlotPicker = ({ providerId, onSlotSelect }: BookingSlotPickerProps) => {
    const [availabilities, setAvailabilities] = useState<Availability[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [slots, setSlots] = useState<Date[]>([]);

    useEffect(() => {
        api.get(`/providers/${providerId}/availability`)
            .then(res => setAvailabilities(res.data))
            .catch(err => console.error("Failed to fetch availability", err))
            .finally(() => setLoading(false));
    }, [providerId]);

    // Helpers
    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getFullYear() === d2.getFullYear() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getDate() === d2.getDate();
    };

    const addDays = (date: Date, days: number) => {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    };

    useEffect(() => {
        if (loading) return;

        // Generate slots for selectedDate based on availability
        const dayOfWeek = selectedDate.getDay();
        const relevantAvailability = availabilities.filter(a => a.day_of_week === dayOfWeek);

        const generatedSlots: Date[] = [];

        relevantAvailability.forEach(availability => {
            const [startH, startM] = availability.start_time.split(':').map(Number);
            const [endH, endM] = availability.end_time.split(':').map(Number);

            let current = new Date(selectedDate);
            current.setHours(startH, startM, 0, 0);

            const end = new Date(selectedDate);
            end.setHours(endH, endM, 0, 0);

            // Assume 1 hour slots
            while (current < end) {
                generatedSlots.push(new Date(current));
                current = new Date(current.getTime() + 60 * 60 * 1000); // Add 1 hour
            }
        });

        setSlots(generatedSlots);
    }, [selectedDate, availabilities, loading]);

    if (loading) return <Loader2 className="animate-spin text-teal-600" />;

    // Simple next 7 days picker
    const next7Days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

    return (
        <div className="space-y-4">
            <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                <Calendar className="w-5 h-5" /> Select a Date & Time
            </h3>

            {/* Date Scroller */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {next7Days.map(date => {
                    const isSelected = isSameDay(date, selectedDate);
                    return (
                        <button
                            key={date.toISOString()}
                            onClick={() => setSelectedDate(date)}
                            className={`flex flex-col items-center p-3 rounded-xl border min-w-[4rem] transition-colors ${isSelected
                                ? 'bg-teal-50 border-teal-500 text-teal-700'
                                : 'bg-white border-gray-100 hover:border-teal-200'
                                }`}
                        >
                            <span className="text-xs uppercase font-semibold">
                                {date.toLocaleDateString('en-US', { weekday: 'short' })}
                            </span>
                            <span className="text-lg font-bold">
                                {date.getDate()}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Time Slots */}
            <div className="grid grid-cols-3 gap-2">
                {slots.length > 0 ? (
                    slots.map(slot => (
                        <button
                            key={slot.toISOString()}
                            onClick={() => onSlotSelect(slot)}
                            className="flex items-center justify-center gap-2 py-2 px-3 rounded-lg border border-gray-200 hover:border-teal-500 hover:bg-teal-50 transition-colors text-sm"
                        >
                            <Clock className="w-4 h-4 text-gray-400" />
                            {slot.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                        </button>
                    ))
                ) : (
                    <div className="col-span-3 text-center text-gray-500 py-4 text-sm bg-gray-50 rounded-lg">
                        No available slots for this day.
                    </div>
                )}
            </div>
        </div>
    );
};
