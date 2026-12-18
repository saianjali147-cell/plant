import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  ImagePlus,
  Leaf,
  Loader2,
  RefreshCw,
  ScanSearch,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Language, PlantAnalysisResult } from '../types';
import { t } from '../i18n/translations';
import { prepareImageForAnalysis } from '../services/storageService';
import { PlantHealthReport } from './PlantHealthReport';

interface PlantScannerPageProps {
  language: Language;
  onScanComplete: (analysis: PlantAnalysisResult, imageDataUrl: string) => void;
  onAddCareRemindersFromAnalysis: (analysis: PlantAnalysisResult) => void;
  onAskAssistantWithAnalysis: (analysis: PlantAnalysisResult) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function PlantScannerPage({
  language,
  onScanComplete,
  onAddCareRemindersFromAnalysis,
  onAskAssistantWithAnalysis,
  onNotify,
}: PlantScannerPageProps) {
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeStage, setAnalyzeStage] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [analysis, setAnalysis] = useState<PlantAnalysisResult | null>(null);
  const [savedCurrent, setSavedCurrent] = useState(false);

  useEffect(() => {
    if (!analyzing) {
      setAnalyzeStage(0);
      return;
    }
    const t1 = window.setTimeout(() => setAnalyzeStage(1), 1500);
    const t2 = window.setTimeout(() => setAnalyzeStage(2), 6500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [analyzing]);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { aiConfigured?: boolean }) => {
        if (active) setAiConfigured(Boolean(data.aiConfigured));
      })
      .catch(() => {
        if (active) setAiConfigured(false);
      });
    return () => {
      active = false;
      stopCameraStream();
    };
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  const handleOpenCamera = async () => {
    setCameraError('');
    setErrorMsg('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is not supported in this browser or context. Please upload a leaf image instead.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(
        'Unable to access camera. Please allow camera permission in your browser or upload a leaf image from your device.'
      );
    }
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setImagePreview(dataUrl);
    setMimeType('image/jpeg');
    setFileName(`camera-leaf-${Date.now()}.jpg`);
    setAnalysis(null);
    setSavedCurrent(false);
    setErrorMsg('');
    stopCameraStream();
  };

  const processFile = (file: File) => {
    setErrorMsg('');
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setErrorMsg('Unsupported file type. Please choose a JPG, JPEG, or PNG image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image exceeds 10 MB size limit. Please select a smaller file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      setImagePreview(result);
      setMimeType(file.type || 'image/jpeg');
      setFileName(file.name);
      setAnalysis(null);
      setSavedCurrent(false);
    };
    reader.readAsDataURL(file);
  };

  const handleTrySampleLeaf = async () => {
    setErrorMsg('');
    try {
      const res = await fetch('/src/assets/images/scanner_leaf_sample_1797603923351.jpg');
      if (!res.ok) throw new Error('Failed to load sample image');
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImagePreview(reader.result);
          setMimeType('image/jpeg');
          setFileName('sample-tomato-leaf.jpg');
          setAnalysis(null);
          setSavedCurrent(false);
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setErrorMsg('Could not load sample leaf image. Please upload an image from your device.');
    }
  };

  const handleClear = () => {
    setImagePreview('');
    setFileName('');
    setAnalysis(null);
    setSavedCurrent(false);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      setErrorMsg('Please upload or capture a plant leaf image before analyzing.');
      return;
    }
    if (aiConfigured === false) {
      setErrorMsg(
        'Plant disease detection is currently unavailable because no AI model is connected.'
      );
      return;
    }

    setAnalyzing(true);
    setErrorMsg('');
    setAnalysis(null);
    setSavedCurrent(false);

    try {
      const optimized = await prepareImageForAnalysis(imagePreview, 768, 0.82);
      const response = await fetch('/api/analyze-plant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: optimized.dataUrl,
          mimeType: optimized.mimeType || mimeType,
          language,
        }),
      });

      const payload = (await response.json()) as {
        analysis?: PlantAnalysisResult;
        error?: string;
        unavailable?: boolean;
      };

      if (!response.ok || !payload.analysis) {
        if (payload.unavailable) {
          setAiConfigured(false);
        }
        throw new Error(
          payload.error || 'Unable to complete AI plant analysis. Please try again.'
        );
      }

      setAnalysis(payload.analysis);

      if (payload.analysis.isPlantImage) {
        onScanComplete(payload.analysis, imagePreview);
        setSavedCurrent(true);
        onNotify('success', 'Plant health analysis complete and saved to your history.');
      } else {
        onNotify('info', 'Image could not be verified as clear plant foliage.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unexpected error analyzing plant image.';
      setErrorMsg(msg);
      onNotify('error', msg);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
          {t(language, 'scannerTitle')}
        </h1>
        <p className="mt-2 text-base text-[#4B5E4D] dark:text-[#9CB0A0]">
          {t(language, 'scannerSubtitle')}
        </p>
      </div>

      {/* Honest AI Unavailable Notice */}
      {aiConfigured === false && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl border border-[#FCA5A5] bg-[#FEE2E2]/70 p-5 text-[#991B1B] dark:border-[#991B1B]/60 dark:bg-[#2B1215] dark:text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-semibold">
              {t(language, 'aiUnavailableTitle')}
            </h2>
            <p className="mt-1 text-sm">
              No AI vision model key is currently connected on the server. PlantCare AI does not simulate or fabricate detection results. Please configure the Gemini API key in Settings &gt; Secrets to enable live leaf diagnosis.
            </p>
          </div>
        </div>
      )}

      {/* Upload + Preview Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) processFile(file);
            }}
            className={`relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-6 transition-colors ${
              isDragging
                ? 'border-[#1B5E20] bg-[#DFF3E3]/50 dark:border-[#66BB6A] dark:bg-[#192B1D]'
                : 'border-[#C5D8C6] bg-[#FFFFFF] dark:border-[#243628] dark:bg-[#121C15]'
            }`}
          >
            {cameraOpen ? (
              <div className="w-full space-y-4">
                <div className="relative overflow-hidden rounded-xl bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="max-h-[360px] w-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>{t(language, 'capturePhoto')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCameraStream}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#142216] dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>{t(language, 'closeCamera')}</span>
                  </button>
                </div>
              </div>
            ) : imagePreview ? (
              <div className="w-full space-y-4">
                <div className="relative overflow-hidden rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] dark:border-[#1F2E23] dark:bg-[#0B120D]">
                  <img
                    src={imagePreview}
                    alt="Preview of uploaded plant leaf for AI diagnosis"
                    className="mx-auto max-h-[360px] w-auto object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="truncate text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                    {fileName} · {mimeType}
                  </span>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7DC] px-3 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEE2E2]/50 dark:border-[#243628] dark:text-[#FCA5A5] dark:hover:bg-[#2B1215]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t(language, 'clearImage')}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex max-w-md flex-col items-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                  <ImagePlus className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
                  Drop a leaf photograph here
                </h2>
                <p className="mt-1.5 text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">
                  {t(language, 'supportedFormats')}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#144718] dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    <span>{t(language, 'uploadImage')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-4 py-2.5 text-sm font-semibold text-[#142216] transition-colors hover:bg-[#DFF3E3] dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0] dark:hover:bg-[#1B2B20]"
                  >
                    <Camera className="h-4 w-4 text-[#1B5E20] dark:text-[#81C784]" aria-hidden="true" />
                    <span>{t(language, 'useCamera')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleTrySampleLeaf}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#1B5E20] underline-offset-4 hover:underline dark:text-[#81C784]"
                >
                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'trySampleLeaf')}</span>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) processFile(file);
              }}
            />
          </div>

          {cameraError && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF3C7]/70 p-3 text-xs text-[#92400E] dark:border-[#92400E]/60 dark:bg-[#2A200C] dark:text-[#FCD34D]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cameraError}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/70 p-4 text-sm text-[#991B1B] dark:border-[#991B1B]/60 dark:bg-[#2B1215] dark:text-[#FCA5A5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Right Column: Action Controls & Photography Guide */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]">
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Run Real-Time AI Inspection
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
              Once your leaf photo is visible, click Analyze Plant to classify plant species, spot visible symptoms, and generate personalized organic care advice.
            </p>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!imagePreview || analyzing || aiConfigured === false}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#144718] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#2E7D32] dark:hover:bg-[#388E3C]"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t(language, 'analyzingPlant')}</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                  <span>{t(language, 'analyzePlant')}</span>
                </>
              )}
            </button>

            {analyzing && (
              <div className="mt-4 space-y-2 rounded-xl border border-[#E6EFE6] bg-[#F8FAF5] p-3.5 text-xs text-[#4B5E4D] dark:border-[#1F2E23] dark:bg-[#0E1710] dark:text-[#9CB0A0]">
                <div className="font-medium text-[#1B5E20] dark:text-[#81C784]">
                  {analyzeStage === 0
                    ? 'Optimizing and uploading leaf image...'
                    : analyzeStage === 1
                    ? 'Inspecting foliage pigmentation, spots, and species...'
                    : 'Compiling personalized organic care & treatment plan...'}
                </div>
                <p>Free AI vision screening typically completes in 10–25 seconds.</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15]">
            <h3 className="font-display text-sm font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Tips for Accurate Leaf Screening
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
              <li>1. Photograph a single affected leaf up close in even natural daylight.</li>
              <li>2. Avoid strong flashlight glare or deep shadows across the blade.</li>
              <li>3. Keep the leaf centered and in sharp focus against a plain background.</li>
              <li>4. Non-plant objects or blurry frames will be rejected rather than guessed.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Unclear / Non-Plant Rejection Box */}
      {analysis && !analysis.isPlantImage && (
        <div className="mt-8 rounded-2xl border border-[#FDE68A] bg-[#FEF3C7]/60 p-6 dark:border-[#92400E]/60 dark:bg-[#2A200C]">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E] dark:text-[#FCD34D]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#78350F] dark:text-[#FDE68A]">
                Unable to Classify Plant Foliage ({analysis.confidence}% confidence)
              </h2>
              <p className="mt-1.5 text-sm text-[#78350F] dark:text-[#FCD34D]">
                {analysis.rejectionReason ||
                  'The uploaded image does not clearly show a plant leaf or crop suitable for health evaluation.'}
              </p>
              <button
                type="button"
                onClick={handleClear}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#92400E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#78350F]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Another Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full AI Plant Health Report */}
      {analysis && analysis.isPlantImage && (
        <div className="mt-10">
          <PlantHealthReport
            analysis={analysis}
            imageDataUrl={imagePreview}
            createdAt={new Date().toISOString()}
            language={language}
            isSaved={savedCurrent}
            onSaveToHistory={() => {
              if (!savedCurrent) {
                onScanComplete(analysis, imagePreview);
                setSavedCurrent(true);
              }
            }}
            onAddCareReminders={() => onAddCareRemindersFromAnalysis(analysis)}
            onAskAssistant={() => onAskAssistantWithAnalysis(analysis)}
          />
        </div>
      )}
    </div>
  );
}
