import { useState } from 'react';
import { LeadData } from '@shared/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { User, Calendar, Hash, Award, Lightbulb, Search, MessageSquare } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { parseSuggestionsToJSX, getSuggestionPreview } from '@/lib/format-suggestions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface ResultsDisplayProps {
  data: LeadData[];
  isLoading?: boolean;
  error?: string | null;
}

const getQualityColor = (quality: string) => {
  switch (quality.toLowerCase()) {
    case 'high':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600 font-semibold';
  if (score >= 60) return 'text-yellow-600 font-semibold';
  return 'text-red-600 font-semibold';
};

export function ResultsDisplay({ data, isLoading, error }: ResultsDisplayProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<LeadData | null>(null);

  const toggleRow = (rowIndex: number) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(rowIndex)) next.delete(rowIndex);
      else next.add(rowIndex);
      return next;
    });
  };

  const openDetails = (lead: LeadData) => {
    setSelectedLead(lead);
    setSheetOpen(true);
  };

  // ✅ Sort results by date (descending: newest first)
  const sortedData = [...data].sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            <span className="ml-3 text-lg">Loading results...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertDescription className="text-red-800">
          {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (data.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-8 text-center">
          <div className="text-gray-500">
            <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No results found</p>
            <p className="text-sm">Try adjusting your search criteria</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Search Results ({sortedData.length} found)
          </CardTitle>
          <CardDescription>
            Lead data matching your search criteria
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Account ID</TableHead>
                  <TableHead className="font-semibold">Account Name</TableHead>
                  <TableHead className="font-semibold">Date</TableHead>
                  <TableHead className="font-semibold">User Name</TableHead>
                  <TableHead className="font-semibold">Quality</TableHead>
                  <TableHead className="font-semibold">Highlight</TableHead>
                  <TableHead className="font-semibold">Suggestions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedData.map((lead, index) => {
                  const isExpanded = expandedRows.has(index);
                  const lines = parseSuggestionsToJSX(lead.suggestions || '');
                  const preview = getSuggestionPreview(lead.suggestions || '', 40);
                  const shouldToggle = lines.length > 1 || (lines[0]?.length ?? 0) > 40;

                  return (
                    <TableRow
                      key={index}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => openDetails(lead)}
                    >
                      <TableCell className="font-mono font-medium">{lead.accountId}</TableCell>
                      <TableCell>{lead.accountName}</TableCell>
                      <TableCell>{lead.date}</TableCell>
                      <TableCell className="font-medium">{lead.userName}</TableCell>
                      <TableCell>
                        <Badge className={getQualityColor(lead.leadQuality)}>
                          {lead.leadQuality}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate" title={lead.highlight}>
                        {lead.highlight}
                      </TableCell>
                      <TableCell className="max-w-xs align-top" onClick={(e) => e.stopPropagation()}>
                        {lead.suggestions ? (
                          <div className="space-y-1">
                            {isExpanded ? (
                              <div className="text-sm text-gray-700">
                                {lines.map((line, lineIndex) => (
                                  <p key={lineIndex} className="mb-1 last:mb-0">
                                    {line}
                                  </p>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm truncate" title={lead.suggestions}>
                                {preview}
                              </p>
                            )}
                            {shouldToggle && (
                              <button
                                type="button"
                                onClick={() => toggleRow(index)}
                                className="text-xs text-blue-600 hover:text-blue-800"
                              >
                                {isExpanded ? 'Show less' : 'Show more'}
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">No suggestions</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {sortedData.map((lead, index) => (
              <Card key={index} className="border-l-4 border-l-orange-500">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Hash className="h-4 w-4 text-gray-500" />
                        <span className="font-mono font-medium">{lead.accountId}</span>
                      </div>
                      <Badge className={getQualityColor(lead.leadQuality)}>
                        {lead.leadQuality}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{lead.accountName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">{lead.userName}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{lead.date}</span>
                    </div>

                    {lead.highlight && (
                      <div className="flex items-start gap-2">
                        <Lightbulb className="h-4 w-4 text-gray-500 mt-0.5" />
                        <span className="text-sm text-gray-700">{lead.highlight}</span>
                      </div>
                    )}

                    {lead.suggestions && (
                      <div className="flex items-start gap-2">
                        <MessageSquare className="h-4 w-4 text-gray-500 mt-0.5" />
                        <div className="text-sm text-gray-700">
                          {parseSuggestionsToJSX(lead.suggestions).map((line, lineIndex) => (
                            <p key={lineIndex} className="mb-1 last:mb-0">
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Lead Details</DialogTitle>
            <DialogDescription>Brief overview of the selected record</DialogDescription>
          </DialogHeader>
          {selectedLead && (
            <div className="mt-2 space-y-6 text-sm">
              {/* Summary */}
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4 text-gray-500" />
                <span className="font-mono font-medium">{selectedLead.accountId}</span>
              </div>

              {/* Details */}
              <div className="grid grid-cols-3 gap-y-2">
                <span className="text-gray-500">Account</span>
                <span className="col-span-2 flex items-center gap-2">
                  <Hash className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">{selectedLead.accountName}</span>
                </span>
                <span className="text-gray-500">Date</span>
                <span className="col-span-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {selectedLead.date}
                </span>
                <span className="text-gray-500">User</span>
                <span className="col-span-2 flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="font-medium">{selectedLead.userName}</span>
                </span>
                <span className="text-gray-500">Quality</span>
                <span className="col-span-2">
                  <Badge className={getQualityColor(selectedLead.leadQuality)}>
                    {selectedLead.leadQuality}
                  </Badge>
                </span>
              </div>

              <hr className="border-gray-200" />

              {/* Highlight */}
              {selectedLead.highlight && (
                <div>
                  <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <Lightbulb className="h-4 w-4" />
                    <span>Highlight</span>
                  </div>
                  <div className="text-gray-800 bg-gray-50 rounded-md p-3 leading-relaxed">
                    {selectedLead.highlight}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {selectedLead.suggestions && (
                <div>
                  <div className="flex items-center gap-2 text-gray-500 mb-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>Suggestions</span>
                  </div>
                  <ul className="text-gray-800 list-disc pl-5 space-y-1">
                    {parseSuggestionsToJSX(selectedLead.suggestions).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
