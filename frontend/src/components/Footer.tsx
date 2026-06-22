import { useNavigate } from 'react-router-dom';
import { Wrench } from 'lucide-react';

export const Footer = () => {
    const navigate = useNavigate();

    return (
        <footer className="bg-gray-900 text-gray-400 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-4 gap-10 mb-12">
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-2.5 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center">
                                <Wrench className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-lg font-extrabold text-white">ServCon</span>
                        </div>
                        <p className="text-sm leading-relaxed max-w-sm">
                            Connecting you with trusted service professionals. Verified, reviewed, and ready to help — whenever you need them.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white text-sm mb-4">Platform</h4>
                        <ul className="space-y-2.5 text-sm">
                            <li><a href="#services" className="hover:text-white transition-colors">Services</a></li>
                            <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                            <li><button onClick={() => navigate('/search')} className="hover:text-white transition-colors">Find Providers</button></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold text-white text-sm mb-4">Company</h4>
                        <ul className="space-y-2.5 text-sm">
                            <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">For Providers</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-gray-800 pt-8 text-center text-xs text-gray-500">
                    &copy; {new Date().getFullYear()} ServCon. All rights reserved.
                </div>
            </div>
        </footer>
    );
};
