import { SheetViewer } from '@/components/SheetViewer';

export default function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-900 via-teal-800 to-teal-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-600 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-orange-300 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="flex justify-end mb-8">
              <a
                href="https://growth.thewiseparrot.club/login"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-full hover:from-orange-600 hover:to-orange-700 transition-all duration-300 font-bold shadow-lg hover:shadow-2xl hover:scale-105 transform"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Dashboard
              </a>
            </div>

            {/* Hero Section */}
            <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16 mb-12">
              {/* Parrot Image */}
              <div className="group relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 rounded-2xl blur-2xl opacity-50 group-hover:opacity-75 transition duration-500 animate-pulse"></div>
                <div className="relative w-48 h-48 lg:w-64 lg:h-64 bg-gradient-to-br from-teal-700 to-teal-900 rounded-2xl p-4 shadow-2xl hover:scale-110 transition-transform duration-300 border-2 border-orange-400/30">
                  <img
                    src="https://cdn.builder.io/api/v1/image/assets%2F20d890f04181440e83da544dcedcd642%2F203c435a51e04c5784ab975b90c60f8a?format=webp&width=800"
                    alt="The Wise Parrot"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Text Content */}
              <div className="max-w-2xl">
                <div className="mb-4">
                  <span className="inline-block px-4 py-2 bg-orange-500/20 border border-orange-500/50 rounded-full text-orange-300 text-sm font-bold uppercase tracking-wider mb-4">
                    ✨ Digital Business Growth
                  </span>
                </div>
                <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight text-white">
                  <span className="block mb-2">The Wise</span>
                  <span className="text-transparent bg-gradient-to-r from-orange-400 to-orange-500 bg-clip-text">
                    Parrot
                  </span>
                </h1>
                <p className="text-xl md:text-2xl text-orange-300 mb-4 font-semibold">
                  Your most Loyal Digital Business Buddy
                </p>
                <div className="h-1 w-24 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full mb-6"></div>
                <p className="text-lg text-teal-100 leading-relaxed mb-6">
                  Browse and explore intelligent data from your spreadsheets. Transform raw data into engaging, professional blog posts with our beautiful modern interface.
                </p>
                <p className="text-sm text-teal-300 italic">
                  "You're not buying software. You're buying intelligence."
                </p>
              </div>
            </div>
          </div>

          {/* Sheet Viewer Section */}
          <div className="mb-12">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-orange-400/30 to-teal-400/30 rounded-3xl blur opacity-20"></div>
              <div className="relative">
                <SheetViewer />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center py-12 border-t border-teal-700/50">
            <p className="text-teal-300 text-sm font-medium">
              © 2025 The Wise Parrot. Your most Loyal Digital Business Buddy.
            </p>
            <p className="text-teal-400 text-xs mt-2">
              Always on — 24/7 digital business buddy
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
