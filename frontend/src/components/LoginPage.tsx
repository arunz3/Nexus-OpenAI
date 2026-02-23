
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../lib/authConfig";
import { Zap, Database } from "lucide-react";

export function LoginPage({ theme }: { theme: 'dark' | 'light' | 'system' }) {
    const { instance } = useMsal();
    const isLight = theme === 'light';

    const handleLogin = () => {
        instance.loginRedirect(loginRequest).catch(e => {
            console.error(e);
        });
    };

    return (
        <div className={`flex h-screen w-full overflow-hidden transition-colors duration-300 ${isLight ? 'bg-white' : 'bg-[#09090b] text-white'}`}>

            {/* Left Side: Brand Experience */}
            <div className="hidden lg:flex flex-1 relative flex-col justify-center px-16 xl:px-24 overflow-hidden bg-[#121820]">
                {/* Background Brand Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#121820] via-[#111827] to-[#1e3a38] opacity-100"></div>

                {/* Subtle Grid Pattern Overlay */}
                <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

                {/* Decorative Glow */}
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#29BDAB] opacity-10 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500 opacity-5 blur-[100px] rounded-full"></div>

                <div className="relative z-10 space-y-10">
                    <div className="flex items-center gap-3">
                        <img
                            src="/logo-dark.png"
                            alt="Powerede.ai"
                            className="h-10 w-auto object-contain"
                        />
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.1]">
                            Powerede <br />
                            <span className="text-[#29BDAB]">GenAI Platform</span>
                        </h1>
                        <p className="text-xl text-teal-100/60 font-medium max-w-lg">
                            Secure Enterprise AI powered by Azure OpenAI
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-6 pt-10">
                        <div className="flex items-start gap-4">
                            <div className="mt-1 w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                <Database className="w-4 h-4 text-[#29BDAB]" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-base">Knowledge Retrieval</h3>
                                <p className="text-white/40 text-sm mt-1 leading-relaxed">Instantly access domain-specific intelligence from across your enterprise document stores.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="mt-1 w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                <Zap className="w-4 h-4 text-[#29BDAB]" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold text-base">Intelligent Automation</h3>
                                <p className="text-white/40 text-sm mt-1 leading-relaxed">Execute complex workflows and bridge tool stacks through natural language commands.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="absolute bottom-12 left-16 xl:left-24 text-white/20 text-xs font-medium tracking-[0.2em] uppercase">
                    Enterprise Edition • v1.0
                </div>
            </div>

            {/* Right Side: Login Card */}
            <div className={`w-full lg:w-[540px] flex flex-col items-center justify-center p-8 sm:p-12 relative z-20 ${isLight ? 'bg-white' : 'bg-[#09090b]'}`}>

                {/* Mobile/Small Screen Logo (Hidden on large) */}
                <div className="lg:hidden flex items-center gap-3 mb-12">
                    <img
                        src={isLight ? "/logo-light.png" : "/logo-dark.png"}
                        alt="Powerede.ai"
                        className="h-8 w-auto object-contain"
                    />
                </div>

                <div className="w-full max-w-sm space-y-8">
                    <div className="text-center lg:text-left">
                        <h2 className={`text-3xl font-bold tracking-tight ${isLight ? 'text-black' : 'text-white'}`}>
                            Welcome to Powerede GenAI
                        </h2>
                        <p className={`mt-3 text-sm leading-relaxed ${isLight ? 'text-gray-500' : 'text-white/50'}`}>
                            Sign in to access your secure enterprise AI workspace, connected knowledge bases, and automation tools.
                        </p>
                    </div>

                    <div className="pt-4">
                        <button
                            onClick={handleLogin}
                            className={`group w-full flex items-center justify-center gap-3 py-4 rounded-xl font-semibold text-sm transition-all duration-300 active:scale-[0.98] border shadow-sm ${isLight
                                ? "bg-black text-white border-black hover:bg-zinc-800"
                                : "bg-white text-black border-white hover:bg-zinc-200"
                                }`}
                        >
                            <svg className="w-5 h-5 transition-transform group-hover:scale-110" viewBox="0 0 23 23">
                                <path fill="#f25022" d="M1 1h10v10H1z" />
                                <path fill="#7fba00" d="M12 1h10v10H12z" />
                                <path fill="#00a4ef" d="M1 12h10v10H1z" />
                                <path fill="#ffb900" d="M12 12h10v10H12z" />
                            </svg>
                            Sign in with Microsoft
                        </button>
                    </div>

                    <div className="pt-8">
                        <div className={`flex flex-col items-center lg:items-start gap-4 text-[11px] font-medium tracking-wide ${isLight ? 'text-gray-400' : 'text-white/20'}`}>
                            <div className="flex items-center gap-6">
                                <a href="#" className="hover:text-[#29BDAB] transition-colors">Privacy Policy</a>
                                <a href="#" className="hover:text-[#29BDAB] transition-colors">Terms of Service</a>
                            </div>
                            {/* <p>© 2026 Powerede.ai. All rights reserved.</p> */}
                            <p>© 2026 &nbsp;
                                <a href="https://powerede.ai" target="_blank" rel="noopener noreferrer">Powerede.ai</a>. 
                                All rights reserved.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
