import React from 'react';

export default function BusLayout({ capacity = 40, bookedSeats = [], selectedSeat, onSelectSeat }) {
    // Generate seats based on capacity
    // Assuming 4 seats per row (2 left, 2 right)
    const totalRows = Math.ceil(capacity / 4);
    const rows = [];

    // Define reserved seats for instructors (e.g., first row, seats 1A and 1B)
    const instructorSeats = ['1A', '1B'];

    for (let i = 0; i < totalRows; i++) {
        const rowSeats = [];
        // Left side (A, B)
        rowSeats.push(`${i + 1}A`);
        rowSeats.push(`${i + 1}B`);
        // Right side (C, D)
        rowSeats.push(`${i + 1}C`);
        rowSeats.push(`${i + 1}D`);
        rows.push(rowSeats);
    }

    return (
        <div className="flex flex-col items-center">
            <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Select Your Seat</h3>
                <div className="flex flex-wrap justify-center gap-4 text-sm mt-2">
                    <div className="flex items-center gap-1">
                        <div className="w-5 h-5 bg-white border border-gray-400 rounded-md shadow-sm"></div>
                        <span>Available</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-5 h-5 bg-gray-400 rounded-md shadow-sm"></div>
                        <span>Booked</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-5 h-5 bg-[#0b1224] rounded-md shadow-sm"></div>
                        <span>Selected</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-5 h-5 bg-amber-200 border border-amber-300 rounded-md shadow-sm flex items-center justify-center text-[10px] font-bold text-amber-800">I</div>
                        <span>Instructor</span>
                    </div>
                </div>
            </div>

            {/* Bus Container */}
            <div className="relative bg-gray-100 p-3 rounded-[3rem] border-4 border-gray-300 shadow-xl max-w-sm w-full">

                {/* Front of Bus (Windshield) */}
                <div className="h-24 bg-gradient-to-b from-blue-100 to-blue-50 rounded-t-[2.5rem] border-b-4 border-gray-300 mb-4 relative overflow-hidden">
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-3/4 h-2 bg-blue-200/50 rounded-full blur-sm"></div>
                    {/* Driver Seat */}
                    <div className="absolute bottom-4 right-8 flex flex-col items-center">
                        <div className="w-12 h-12 bg-gray-800 rounded-lg shadow-lg flex items-center justify-center relative">
                            <div className="w-10 h-10 rounded-full border-4 border-gray-600"></div> {/* Steering Wheel */}
                            <div className="absolute -right-2 top-1/2 w-4 h-2 bg-gray-600"></div>
                        </div>
                        <span className="text-[10px] font-bold text-gray-600 mt-1 uppercase tracking-wider">Driver</span>
                    </div>
                    {/* Door Area */}
                    <div className="absolute bottom-0 left-8 w-12 h-1 bg-yellow-400"></div>
                </div>

                {/* Seating Area */}
                <div className="bg-white px-4 py-6 rounded-2xl shadow-inner border border-gray-200 min-h-[300px]">
                    <div className="space-y-3">
                        {rows.map((row, rowIndex) => (
                            <div key={rowIndex} className="flex justify-between items-center relative">
                                {/* Left Side */}
                                <div className="flex gap-2">
                                    {row.slice(0, 2).map((seatId) => {
                                        const isInstructor = instructorSeats.includes(seatId);
                                        const isBooked = bookedSeats.includes(seatId);
                                        const isSelected = selectedSeat === seatId;

                                        return (
                                            <button
                                                key={seatId}
                                                disabled={isBooked || isInstructor}
                                                onClick={() => onSelectSeat(seatId)}
                                                className={`
                                                    w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-200 relative group
                                                    ${isInstructor
                                                        ? 'bg-amber-100 border border-amber-300 text-amber-800 cursor-not-allowed'
                                                        : isBooked
                                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                            : isSelected
                                                                ? 'bg-[#0b1224] text-white shadow-lg transform scale-105 ring-2 ring-offset-1 ring-[#0b1224]'
                                                                : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-[#0b1224] hover:text-[#0b1224] hover:shadow-md'
                                                    }
                                                `}
                                                title={isInstructor ? "Instructor Seat (Reserved)" : isBooked ? `Seat ${seatId} (Booked)` : `Seat ${seatId}`}
                                            >
                                                {isInstructor ? 'I' : seatId}
                                                {/* Headrest visual */}
                                                <div className={`absolute -top-1 w-6 h-1 rounded-full ${isInstructor ? 'bg-amber-300' : isBooked ? 'bg-gray-400' : isSelected ? 'bg-[#1a2540]' : 'bg-gray-300'}`}></div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Aisle Number */}
                                <div className="w-6 text-center text-[10px] font-mono text-gray-400 select-none">
                                    {rowIndex + 1}
                                </div>

                                {/* Right Side */}
                                <div className="flex gap-2">
                                    {row.slice(2, 4).map((seatId) => {
                                        const isInstructor = instructorSeats.includes(seatId);
                                        const isBooked = bookedSeats.includes(seatId);
                                        const isSelected = selectedSeat === seatId;

                                        return (
                                            <button
                                                key={seatId}
                                                disabled={isBooked || isInstructor}
                                                onClick={() => onSelectSeat(seatId)}
                                                className={`
                                                    w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold transition-all duration-200 relative group
                                                    ${isInstructor
                                                        ? 'bg-amber-100 border border-amber-300 text-amber-800 cursor-not-allowed'
                                                        : isBooked
                                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                            : isSelected
                                                                ? 'bg-[#0b1224] text-white shadow-lg transform scale-105 ring-2 ring-offset-1 ring-[#0b1224]'
                                                                : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-[#0b1224] hover:text-[#0b1224] hover:shadow-md'
                                                    }
                                                `}
                                                title={isInstructor ? "Instructor Seat (Reserved)" : isBooked ? `Seat ${seatId} (Booked)` : `Seat ${seatId}`}
                                            >
                                                {isInstructor ? 'I' : seatId}
                                                {/* Headrest visual */}
                                                <div className={`absolute -top-1 w-6 h-1 rounded-full ${isInstructor ? 'bg-amber-300' : isBooked ? 'bg-gray-400' : isSelected ? 'bg-[#1a2540]' : 'bg-gray-300'}`}></div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Back of Bus */}
                <div className="h-4 bg-gray-200 rounded-b-xl mt-2 border-t border-gray-300 flex justify-between px-8 items-center">
                    <div className="w-8 h-2 bg-red-500/80 rounded-full blur-[1px]"></div>
                    <div className="w-8 h-2 bg-red-500/80 rounded-full blur-[1px]"></div>
                </div>

                {/* Wheels */}
                <div className="absolute -left-2 top-32 w-2 h-16 bg-gray-800 rounded-l-lg"></div>
                <div className="absolute -right-2 top-32 w-2 h-16 bg-gray-800 rounded-r-lg"></div>

                <div className="absolute -left-2 bottom-32 w-2 h-16 bg-gray-800 rounded-l-lg"></div>
                <div className="absolute -right-2 bottom-32 w-2 h-16 bg-gray-800 rounded-r-lg"></div>
            </div>
        </div>
    );
}
