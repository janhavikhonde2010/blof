import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSheetData, getAllSheets, SheetData } from '@/lib/google-sheets';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2, Calendar, User, ArrowRight, ArrowLeft, Menu, X } from 'lucide-react';

export function SheetViewer() {
  const [currentSheetIndex, setCurrentSheetIndex] = useState(0);
  const [currentRowIndex, setCurrentRowIndex] = useState(0);
  const [selectedSheet, setSelectedSheet] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isPageTurning, setIsPageTurning] = useState(false);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');

  const { data: sheets, isLoading: sheetsLoading, error: sheetsError } = useQuery({
    queryKey: ['sheets'],
    queryFn: getAllSheets,
  });

  useEffect(() => {
    if (sheets && sheets.length > 0 && !selectedSheet) {
      setSelectedSheet(sheets[currentSheetIndex]);
    }
  }, [sheets]);

  const { data: sheetData, isLoading: dataLoading, error: dataError } = useQuery({
    queryKey: ['sheet', selectedSheet],
    queryFn: () => selectedSheet ? getSheetData(selectedSheet) : null,
    enabled: !!selectedSheet,
  });

  if (sheetsLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
          <p className="text-teal-200 font-medium">Loading articles...</p>
        </div>
      </div>
    );
  }

  if (sheetsError || dataError) {
    return (
      <Alert variant="destructive" className="mb-8 max-w-6xl mx-auto bg-red-900/30 border-red-700/50">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-red-200">
          {sheetsError ? 'Failed to load sheets' : 'Failed to load sheet data'}
        </AlertDescription>
      </Alert>
    );
  }

  if (!sheets || sheets.length === 0) {
    return (
      <Alert className="mb-8 max-w-6xl mx-auto bg-teal-800/30 border-teal-700/50">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-teal-200">No sheets found in the spreadsheet</AlertDescription>
      </Alert>
    );
  }

  if (dataLoading || !sheetData) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
          <p className="text-teal-200 font-medium">Loading article...</p>
        </div>
      </div>
    );
  }

  if (sheetData.rows.length === 0) {
    return (
      <Alert className="mb-8 max-w-6xl mx-auto bg-teal-800/30 border-teal-700/50">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-teal-200">No data found in this sheet</AlertDescription>
      </Alert>
    );
  }

  const currentRow = sheetData.rows[currentRowIndex];
  const headers = sheetData.headers;

  const findHeader = (search: string) =>
    headers.find((h) => h.toLowerCase().includes(search.toLowerCase()));

  const titleKey = findHeader('title') || findHeader('blog title') || findHeader('heading') || findHeader('headline');
  const contentKey = findHeader('content') || findHeader('description') || findHeader('body') || findHeader('text') || findHeader('article');
  const authorKey = findHeader('author') || findHeader('writer') || findHeader('by') || findHeader('creator');
  const dateKey = findHeader('date') || findHeader('published') || findHeader('publish date');
  const imageKey = findHeader('image') || findHeader('featured image') || findHeader('cover');

  const title = titleKey ? currentRow[titleKey] : 'Untitled Blog Post';
  const content = contentKey ? currentRow[contentKey] : '';
  const author = authorKey ? currentRow[authorKey] : '';
  const date = dateKey ? currentRow[dateKey] : '';
  const image = imageKey ? currentRow[imageKey] : '';

  const usedKeys = new Set([titleKey, contentKey, authorKey, dateKey, imageKey].filter(Boolean) as string[]);
  const additionalFields = headers.filter((h) => !usedKeys.has(h));

  const hasNextRow = currentRowIndex < sheetData.rows.length - 1;
  const hasPrevRow = currentRowIndex > 0;
  const hasNextSheet = currentSheetIndex < sheets.length - 1;
  const hasPrevSheet = currentSheetIndex > 0;

  const handleNextRow = () => {
    setTurnDirection('next');
    setIsPageTurning(true);
    setTimeout(() => {
      if (hasNextRow) {
        setCurrentRowIndex(currentRowIndex + 1);
      } else if (hasNextSheet) {
        setCurrentSheetIndex(currentSheetIndex + 1);
        setCurrentRowIndex(0);
        setSelectedSheet(sheets[currentSheetIndex + 1]);
      }
      setIsPageTurning(false);
    }, 400);
  };

  const handlePrevRow = () => {
    setTurnDirection('prev');
    setIsPageTurning(true);
    setTimeout(() => {
      if (hasPrevRow) {
        setCurrentRowIndex(currentRowIndex - 1);
      } else if (hasPrevSheet) {
        setCurrentSheetIndex(currentSheetIndex - 1);
        setSelectedSheet(sheets[currentSheetIndex - 1]);
        setCurrentRowIndex(0);
      }
      setIsPageTurning(false);
    }, 400);
  };

  const handleBlogSelect = (index: number) => {
    setCurrentRowIndex(index);
    setSidebarOpen(false);
  };

  const getBlogTitle = (row: Record<string, string>) => {
    return titleKey ? row[titleKey] : 'Untitled Blog Post';
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-teal-950 via-teal-900 to-teal-950 pb-16 relative">
      {/* Animated gradient background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 right-0 w-80 h-80 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-20 left-0 w-80 h-80 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10 flex">
        {/* Sidebar */}
        <aside
          className={`
            fixed md:relative md:w-80 h-screen bg-gradient-to-b from-teal-950 via-teal-900 to-teal-950 text-white shadow-2xl transition-all duration-300 z-40 border-r border-orange-500/20
            ${sidebarOpen ? 'w-80' : 'w-0 md:w-80'}
            overflow-hidden md:overflow-visible
          `}
        >
          <div className="p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold bg-gradient-to-r from-orange-400 to-orange-500 bg-clip-text text-transparent">
                📚 Articles
              </h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="md:hidden text-white hover:bg-teal-800 p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {sheetData.rows.map((row, index) => {
                const blogTitle = getBlogTitle(row);
                const isActive = index === currentRowIndex;
                return (
                  <button
                    key={index}
                    onClick={() => handleBlogSelect(index)}
                    className={`
                      w-full text-left px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold group
                      ${
                        isActive
                          ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30 scale-105'
                          : 'text-teal-100 hover:bg-teal-800/50 hover:text-white hover:scale-102 border border-transparent hover:border-orange-500/30'
                      }
                    `}
                  >
                    <div className="line-clamp-2 break-words group-hover:line-clamp-none transition-all">{blogTitle}</div>
                    <div className="text-xs mt-1 opacity-75 font-normal">Article {index + 1}</div>
                  </button>
                );
              })}
            </div>

            {sheets.length > 1 && (
              <div className="mt-8 pt-8 border-t border-teal-700">
                <p className="text-xs text-teal-300 mb-3 uppercase tracking-widest font-bold">Sheets</p>
                <div className="space-y-2">
                  {sheets.map((sheet, index) => (
                    <button
                      key={sheet}
                      onClick={() => {
                        setCurrentSheetIndex(index);
                        setCurrentRowIndex(0);
                        setSelectedSheet(sheet);
                      }}
                      className={`
                        w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-all
                        ${
                          index === currentSheetIndex
                            ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30'
                            : 'text-teal-300 hover:bg-teal-800/50 hover:text-white'
                        }
                      `}
                    >
                      {sheet}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Mobile Menu Button */}
          <div className="md:hidden sticky top-0 z-30 bg-teal-900 border-b border-orange-500/20">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="m-4 p-2 hover:bg-teal-800 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6 text-orange-400" />
            </button>
          </div>

          <div className="max-w-4xl mx-auto px-4 md:px-8 py-8">
            {/* Page Counter */}
            <div className={`mb-8 flex items-center gap-3 transition-all duration-300 ${isPageTurning ? 'opacity-50' : 'opacity-100'}`}>
              <div className="h-1 w-12 bg-gradient-to-r from-orange-400 to-orange-500 rounded-full"></div>
              <p className="text-sm font-bold text-orange-400 uppercase tracking-wider">
                Article {currentRowIndex + 1} of {sheetData.rows.length}
              </p>
            </div>

            {/* Main Article Container */}
            <article
              className={`
                bg-gradient-to-br from-teal-800/40 via-teal-800/30 to-teal-900/40 rounded-3xl shadow-2xl overflow-hidden border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300 hover:shadow-orange-500/20 backdrop-blur-sm
                ${isPageTurning ? (turnDirection === 'next' ? 'animate-page-flip-next' : 'animate-page-flip-prev') : ''}
              `}
              style={{
                perspective: '1000px',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Featured Image Section */}
              {image && (
                <div className="w-full h-96 bg-teal-700/30 overflow-hidden relative group">
                  <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950 via-transparent to-transparent"></div>
                </div>
              )}

              {/* Content Section */}
              <div className={`p-8 md:p-12 ${isPageTurning ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}>
                {/* Title */}
                <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-8 hover:text-transparent hover:bg-gradient-to-r hover:from-orange-400 hover:to-orange-300 hover:bg-clip-text transition-all duration-300">
                  {title}
                </h1>

                {/* Author & Date Metadata */}
                <div className="flex flex-wrap items-center gap-6 mb-8 pb-8 border-b border-teal-700/50">
                  {author && (
                    <div className="flex items-center gap-3 group cursor-pointer hover:scale-105 transition-transform">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-orange-500/50 transition-all">
                        <User className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-teal-300 uppercase tracking-wider">Author</p>
                        <p className="text-base font-bold text-white group-hover:text-orange-400 transition-colors">{author}</p>
                      </div>
                    </div>
                  )}

                  {date && (
                    <div className="flex items-center gap-3 group cursor-pointer hover:scale-105 transition-transform">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400/80 to-orange-600/80 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-orange-500/50 transition-all">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-teal-300 uppercase tracking-wider">Published</p>
                        <p className="text-base font-bold text-white group-hover:text-orange-300 transition-colors">{date}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Main Content */}
                {content && (
                  <div className="mb-10">
                    <div className="text-lg leading-relaxed text-teal-100 whitespace-pre-line space-y-4">
                      {content.split('\n\n').map((paragraph, idx) => (
                        <p key={idx} className="text-base md:text-lg hover:text-white transition-colors duration-200">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional Fields */}
                {additionalFields.length > 0 && (
                  <div className="mt-10 pt-8 border-t border-teal-700/50">
                    <h3 className="text-sm font-bold text-teal-200 uppercase tracking-wider mb-6">
                      ✨ Additional Information
                    </h3>
                    <div className="grid gap-6 md:grid-cols-2">
                      {additionalFields.map((field) => (
                        <div
                          key={field}
                          className="bg-gradient-to-br from-teal-800/60 to-teal-900/60 rounded-xl p-6 border border-orange-500/20 hover:border-orange-500/50 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 cursor-pointer group backdrop-blur-sm"
                        >
                          <p className="text-xs font-bold text-teal-300 uppercase tracking-wider mb-2 group-hover:text-orange-400 transition-colors">
                            {field}
                          </p>
                          <p className="text-sm text-teal-100 font-semibold break-words group-hover:text-white transition-colors">
                            {currentRow[field] || '—'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>

            {/* Navigation Footer */}
            <div className="mt-12 flex flex-col sm:flex-row justify-between items-center gap-6">
              <Button
                onClick={handlePrevRow}
                disabled={!hasPrevRow && !hasPrevSheet}
                className="w-full sm:w-auto border-teal-600 text-teal-100 hover:bg-teal-800/50 hover:border-teal-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 hover:scale-105 hover:shadow-lg"
                variant="outline"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous Article
              </Button>

              <div className="text-sm font-bold text-teal-100 px-4 bg-teal-800/50 rounded-lg py-2 border border-orange-500/20">
                {currentRowIndex + 1} <span className="text-teal-400">of</span> {sheetData.rows.length}
              </div>

              <Button
                onClick={handleNextRow}
                disabled={!hasNextRow && !hasNextSheet}
                className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold shadow-lg hover:shadow-2xl hover:shadow-orange-500/50 transition-all duration-300 hover:scale-105 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next Article
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>

            {!hasNextRow && !hasNextSheet && (
              <div className="mt-8 text-center py-6 bg-teal-800/30 border border-teal-700/50 rounded-xl backdrop-blur-sm">
                <p className="text-teal-200 text-sm font-semibold">🎉 You've reached the end of the articles</p>
              </div>
            )}
          </div>
        </main>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-30 md:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </div>

      <style>{`
        @keyframes pageFlipNext {
          0% {
            transform: rotateY(0deg) rotateX(0deg);
            opacity: 1;
          }
          50% {
            transform: rotateY(90deg) rotateX(5deg);
            opacity: 0.5;
          }
          100% {
            transform: rotateY(0deg) rotateX(0deg);
            opacity: 1;
          }
        }

        @keyframes pageFlipPrev {
          0% {
            transform: rotateY(0deg) rotateX(0deg);
            opacity: 1;
          }
          50% {
            transform: rotateY(-90deg) rotateX(-5deg);
            opacity: 0.5;
          }
          100% {
            transform: rotateY(0deg) rotateX(0deg);
            opacity: 1;
          }
        }

        .animate-page-flip-next {
          animation: pageFlipNext 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .animate-page-flip-prev {
          animation: pageFlipPrev 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(249, 115, 22, 0.5);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(249, 115, 22, 0.8);
        }
      `}</style>
    </div>
  );
}
