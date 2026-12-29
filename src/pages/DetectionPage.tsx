import React, { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, RefreshCw, ScanLine, Trash2, UploadCloud } from 'lucide-react';
import { apiFetch } from '../services/api';
import type { DetectionRecord } from '../types';
import { formatBytes } from '../utils/format';
import { FadeSection } from '../components/MotionPrimitives';
import { ReportDocument } from '../components/ReportDocument';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const PROCESSING_STAGES = [
  'Uploading photograph securely to server…',
  'Verifying image signature and dimensions…',
  'Running foliage check and visual symptom analysis…',
  'Structuring findings and saving assessment report…',
];

export function DetectionPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysing, setAnalysing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [result, setResult] = useState<DetectionRecord | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!analysing) {
      setStageIndex(0);
      return;
    }
    // Advance user-facing stage indicator accurately while awaiting live server response
    const timers = [
      setTimeout(() => setStageIndex(1), 650),
      setTimeout(() => setStageIndex(2), 1600),
      setTimeout(() => setStageIndex(3), 4800),
    ];
    return () => timers.forEach(clearTimeout);
  }, [analysing]);

  const handleSelectFile = (file: File | undefined | null) => {
    setValidationError(null);
    setAnalysisError(null);
    setResult(null);

    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const validType =
      ALLOWED_TYPES.includes(file.type.toLowerCase()) ||
      ['jpg', 'jpeg', 'png', 'webp'].includes(ext);

    if (!validType) {
      setValidationError('Please upload a JPG, JPEG, PNG, or WEBP leaf photograph.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setValidationError('File exceeds the 10 MB maximum upload size.');
      return;
    }
    if (file.size === 0) {
      setValidationError('The selected file appears to be empty.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setDimensions(null);

    const probe = new Image();
    probe.onload = () => {
      setDimensions({ width: probe.naturalWidth, height: probe.naturalHeight });
    };
    probe.src = nextUrl;
  };

  const handleRemoveFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setDimensions(null);
    setValidationError(null);
    setAnalysisError(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (analysing) return;
    handleSelectFile(e.dataTransfer.files?.[0]);
  };

  const handleAnalyse = async () => {
    if (!selectedFile || analysing) return;
    setAnalysisError(null);
    setAnalysing(true);
    setStageIndex(0);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90_000);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);

      const data = await apiFetch<{ detection: DetectionRecord }>('/api/detection/analyse', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      setResult(data.detection);
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setAnalysisError('Analysis timed out after 90 seconds. Please retry with a smaller image.');
      } else {
        setAnalysisError(
          err instanceof Error
            ? err.message
            : 'Unable to complete leaf analysis right now. Please retry.',
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setAnalysing(false);
    }
  };

  if (result) {
    return (
      <FadeSection className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#103A2B] tracking-tight">
            Leaf Assessment Complete
          </h2>
          <p className="text-sm text-[#526056]">
            Review preliminary findings, observable symptoms, and management recommendations below.
          </p>
        </div>

        <ReportDocument detection={result} onAnalyseAnother={handleRemoveFile} />
      </FadeSection>
    );
  }

  return (
    <FadeSection className="max-w-5xl mx-auto space-y-8">
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#103A2B] tracking-tight">
          Leaf Detection Workspace
        </h2>
        <p className="text-sm sm:text-[15px] text-[#526056]">
          Upload a focused photograph of a plant leaf to screen for visible disease symptoms, pest
          damage, or physiological stress.
        </p>
      </div>

      {/* Hidden inputs for file browse and mobile camera capture */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => handleSelectFile(e.target.files?.[0])}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleSelectFile(e.target.files?.[0])}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {validationError && (
            <div
              role="alert"
              className="px-4 py-3 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md"
            >
              {validationError}
            </div>
          )}

          {analysisError && (
            <div
              role="alert"
              className="px-4 py-3.5 text-sm text-[#A84338] bg-[#FDF3F2] border border-[#E8C5C1] rounded-md space-y-1"
            >
              <p className="font-medium">Analysis could not be completed</p>
              <p className="text-xs sm:text-sm text-[#8B352C]">{analysisError}</p>
            </div>
          )}

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`bg-white border-2 border-dashed rounded-lg p-10 sm:p-14 text-center transition-colors ${
                isDragging ? 'border-[#174B35] bg-[#EAF0E8]/50' : 'border-[#C8D4C6]'
              }`}
            >
              <div className="mx-auto w-12 h-12 rounded-md bg-[#EAF0E8] text-[#174B35] flex items-center justify-center mb-4">
                <UploadCloud size={24} strokeWidth={1.75} />
              </div>
              <h3 className="font-display text-lg font-semibold text-[#202A24]">
                Drop a leaf photograph here
              </h3>
              <p className="text-sm text-[#526056] mt-1.5 max-w-sm mx-auto">
                JPG, JPEG, PNG, or WEBP up to 10 MB. Your image is processed securely on the server.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-2.5 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors"
                >
                  Browse Files
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#174B35] bg-white border border-[#DCE2DA] hover:bg-[#EAF0E8] rounded-md transition-colors"
                >
                  <Camera size={16} />
                  Use Camera
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE2DA] rounded-lg overflow-hidden">
              <div className="aspect-[16/10] bg-[#1D2620] relative flex items-center justify-center overflow-hidden">
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt={`Selected leaf preview: ${selectedFile.name}`}
                    className={`w-full h-full object-contain transition-opacity duration-200 ${
                      analysing ? 'opacity-45' : 'opacity-100'
                    }`}
                  />
                )}

                {analysing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#103A2B]/65 text-white p-6 text-center space-y-3">
                    <Loader2 size={28} className="animate-spin text-[#DCE9DD]" />
                    <div className="space-y-1">
                      <p className="font-display text-base font-semibold">
                        Analysing leaf photograph
                      </p>
                      <p className="text-sm text-[#D6E4D8]">{PROCESSING_STAGES[stageIndex]}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DCE2DA]">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-[#202A24] truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[#758078] tabular-nums">
                    {formatBytes(selectedFile.size)}
                    {dimensions && ` · ${dimensions.width} × ${dimensions.height} px`}
                    {' · Ready to analyse'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={analysing}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#202A24] bg-white border border-[#DCE2DA] hover:bg-[#F1F4EE] disabled:opacity-50 rounded-md"
                  >
                    <RefreshCw size={14} />
                    Replace
                  </button>
                  <button
                    type="button"
                    disabled={analysing}
                    onClick={handleRemoveFile}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#A84338] bg-white border border-[#E8C5C1] hover:bg-[#FDF3F2] disabled:opacity-50 rounded-md"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                  <button
                    type="button"
                    disabled={analysing}
                    onClick={handleAnalyse}
                    className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] disabled:opacity-60 rounded-md transition-colors"
                  >
                    {analysing ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Analysing…
                      </>
                    ) : (
                      <>
                        <ScanLine size={15} />
                        Analyse Leaf
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Helpful capture guidance column */}
        <aside className="lg:col-span-4 bg-white border border-[#DCE2DA] rounded-lg p-6 space-y-5">
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-[#103A2B]">
              Capture Checklist
            </h3>
            <p className="text-xs text-[#758078]">
              Clear photographs produce more dependable preliminary assessments.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-[#202A24] leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="text-[#52785B] font-semibold" aria-hidden="true">
                —
              </span>
              <span>Photograph the leaf in natural lighting without direct camera flash.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#52785B] font-semibold" aria-hidden="true">
                —
              </span>
              <span>Keep the leaf flat and sharply in focus so veins and lesions are clear.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#52785B] font-semibold" aria-hidden="true">
                —
              </span>
              <span>Capture visible symptoms clearly, including borders and discoloration.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-[#52785B] font-semibold" aria-hidden="true">
                —
              </span>
              <span>Avoid excessive background clutter, soil, or overlapping branches.</span>
            </li>
          </ul>
          <div className="pt-4 border-t border-[#E6EBE4] text-xs text-[#758078] leading-relaxed">
            Non-leaf images and severely blurred frames are flagged as uncertain rather than
            producing a guessed diagnosis.
          </div>
        </aside>
      </div>
    </FadeSection>
  );
}
