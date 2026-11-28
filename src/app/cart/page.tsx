"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Magnetic } from "@/components/Magnetic";
import { cn } from "@/lib/utils";
import { formatPkr } from "@/lib/currency";

export default function CartPage() {
    const [isLoading, setIsLoading] = useState(true);
    const { cart, removeFromCart, updateQuantity, getTotalPrice, getTotalItems } = useCart();
    const total = getTotalPrice();
    const itemCount = getTotalItems();

    useEffect(() => {
        const timer = setTimeout(() => setIsLoading(false), 800);
        return () => clearTimeout(timer);
    }, []);

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-background pt-24 md:pt-32 pb-12 md:pb-20 px-4 md:px-6 flex items-center justify-center">
                <AnimatePresence>
                    {isLoading && (
                        <motion.div
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                            className="fixed inset-0 z-[100] bg-background flex items-center justify-center"
                        >
                            <div className="flex flex-col items-center gap-6">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-16 h-16 border-4 border-energy/30 border-t-energy rounded-full"
                                />
                                <motion.p
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-foreground/60 font-bold text-lg"
                                >
                                    Loading Cart...
                                </motion.p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isLoading ? 0 : 1 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-2xl w-full text-center"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-dark p-8 md:p-12 rounded-[40px] md:rounded-[60px]"
                    >
                        <ShoppingBag className="w-16 h-16 md:w-24 md:h-24 text-foreground/20 mx-auto mb-6" />
                        <h1 className="text-3xl md:text-5xl font-display tracking-tight mb-4 text-foreground uppercase">
                            Your Cart is <span className="text-energy">Empty</span>
                        </h1>
                        <p className="text-foreground/50 mb-8 text-sm md:text-base">
                            Add some energy drinks to power up your day!
                        </p>
                        <Magnetic>
                            <Link
                                href="/shop"
                                className="px-8 py-4 md:px-12 md:py-5 bg-energy text-[#140B06] rounded-full font-black text-base md:text-lg inline-flex items-center justify-center gap-2 mx-auto hover:scale-105 transition-transform whitespace-nowrap"
                            >
                                <Zap className="w-5 h-5" />
                                SHOP NOW
                            </Link>
                        </Magnetic>
                    </motion.div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background pt-24 md:pt-32 pb-12 md:pb-20 px-4 md:px-6">
            <AnimatePresence>
                {isLoading && (
                    <motion.div
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5 }}
                        className="fixed inset-0 z-[100] bg-background flex items-center justify-center"
                    >
                        <div className="flex flex-col items-center gap-6">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="w-16 h-16 border-4 border-energy/30 border-t-energy rounded-full"
                            />
                            <motion.p
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-foreground/60 font-bold text-lg"
                            >
                                Loading Cart...
                            </motion.p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: isLoading ? 0 : 1 }}
                transition={{ duration: 0.8 }}
            >
                <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 md:mb-12"
                >
                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-display tracking-tight mb-2 text-foreground uppercase">
                        Your <span className="text-energy">Cart</span>
                    </h1>
                    <p className="text-foreground/50 text-sm md:text-base">
                        {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        <AnimatePresence>
                            {cart.map((item, idx) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="glass-dark p-4 md:p-6 rounded-[24px] md:rounded-[32px] flex flex-col sm:flex-row gap-4 md:gap-6"
                                >
                                    {/* Product Image */}
                                    <div className="relative w-full sm:w-32 md:w-40 h-48 sm:h-32 md:h-40 flex-shrink-0 rounded-2xl overflow-hidden">
                                        <Image
                                            src={item.image}
                                            alt={item.name}
                                            fill
                                            className="object-contain"
                                            sizes="(max-width: 640px) 100vw, 160px"
                                        />
                                    </div>

                                    {/* Product Info */}
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-xl md:text-2xl font-display text-foreground mb-2 uppercase tracking-tight">
                                                {item.name}
                                            </h3>
                                            <p className="text-energy font-bold text-lg md:text-xl">
                                                {formatPkr(item.price)}
                                            </p>
                                        </div>

                                        {/* Quantity Controls */}
                                        <div className="flex items-center justify-between mt-4">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    className="w-8 h-8 md:w-10 md:h-10 rounded-lg glass flex items-center justify-center text-foreground hover:bg-energy transition-colors"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <span className="text-foreground font-black text-lg md:text-xl w-12 text-center">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="w-8 h-8 md:w-10 md:h-10 rounded-lg glass flex items-center justify-center text-foreground hover:bg-energy transition-colors"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="p-2 md:p-3 rounded-lg glass text-foreground/70 hover:text-energy hover:bg-energy/10 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                                            </button>
                                        </div>

                                        <div className="mt-2 text-right">
                                            <p className="text-foreground/50 text-sm">
                                                Subtotal: <span className="text-energy font-bold">{formatPkr(item.price * item.quantity)}</span>
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="glass-dark p-6 md:p-8 rounded-[32px] md:rounded-[40px] sticky top-24"
                        >
                            <h2 className="text-2xl md:text-3xl font-display tracking-tight mb-6 text-foreground uppercase">
                                Order Summary
                            </h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-foreground/70 text-sm md:text-base">
                                    <span>Subtotal</span>
                                    <span>{formatPkr(total)}</span>
                                </div>
                                <div className="flex justify-between text-foreground/70 text-sm md:text-base">
                                    <span>Shipping</span>
                                    <span className="text-energy">FREE</span>
                                </div>
                                <div className="h-px bg-white/10 my-4" />
                                <div className="flex justify-between text-foreground text-lg md:text-xl font-black">
                                    <span>Total</span>
                                    <span className="text-energy">{formatPkr(total)}</span>
                                </div>
                            </div>

                            <Magnetic>
                                <Link
                                    href="/checkout"
                                    className="w-full py-4 md:py-5 bg-energy text-[#140B06] rounded-full font-black text-base md:text-lg flex items-center justify-center gap-2 hover:scale-105 transition-transform shadow-xl shadow-energy/20"
                                >
                                    PROCEED TO CHECKOUT
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                            </Magnetic>

                            <Link
                                href="/shop"
                                className="block text-center mt-4 text-foreground/50 hover:text-energy text-sm md:text-base transition-colors"
                            >
                                Continue Shopping
                            </Link>
                        </motion.div>
                    </div>
                </div>
                </div>
            </motion.div>
        </div>
    );
}



