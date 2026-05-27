import React, { useState, useRef, useEffect } from "react";
import { 
  Camera, 
  UploadCloud, 
  Mic, 
  MicOff, 
  Barcode, 
  Sparkles, 
  AlertTriangle, 
  X, 
  Zap, 
  Image as ImageIcon,
  Copy
} from "lucide-react";
import { AIProductInfo, RetailerDeal, RecommendationInsight } from "../types";

interface UploadSearchProps {
  onAnalysisSuccess: (
    imageBase64: string,
    aiInfo: AIProductInfo,
    deals: RetailerDeal[],
    insights: RecommendationInsight
  ) => void;
  setTab: (tab: string) => void;
}

// 4 high-end preview products for one-click instant demo testing
const DEMO_PRODUCTS = [
  {
    name: "Nike Air Max 270",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
    category: "Shoes",
    fallbackUrl: "shoes",
  },
  {
    name: "iPhone 15 Pro Max",
    image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80",
    category: "Electronics",
    fallbackUrl: "electronics",
  },
  {
    name: "Sony WH-1000XM5",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
    category: "Electronics",
    fallbackUrl: "electronics",
  },
  {
    name: "Aēsop Resurrection Soap",
    image: "https://images.unsplash.com/photo-1608248597481-496100c8c836?w=600&auto=format&fit=crop&q=80",
    category: "Beauty",
    fallbackUrl: "beauty",
  }
];

export const UploadSearch: React.FC<UploadSearchProps> = ({ onAnalysisSuccess, setTab }) => {
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingStep, setAnalyzingStep] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Camera States
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Voice Search States
  const [recording, setRecording] = useState(false);
  const [speechText, setSpeechText] = useState("");
  const recognitionRef = useRef<any | null>(null);

  // Barcode State
  const [showBarcode, setShowBarcode] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState("");

  // Paste buffer listeners
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            processImageBlob(blob);
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  // Web Speech API Initialization
  useEffect(() => {
    const windowWithSpeech = window as any;
    const SpeechRecognition = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setRecording(true);
        setSpeechText("Listening for product name...");
      };

      rec.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setSpeechText(`Searching for: "${text}"`);
        triggerTextSearch(text);
      };

      rec.onerror = () => {
        setRecording(false);
        setSpeechText("Speech error. Try speaking clearly.");
      };

      rec.onend = () => {
        setRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Toggle Voice Recording
  const toggleRecording = () => {
    if (!recognitionRef.current) {
      setErrorMsg("Voice recognition is not supported in this browser environment.");
      return;
    }
    if (recording) {
      recognitionRef.current.stop();
    } else {
      setErrorMsg(null);
      recognitionRef.current.start();
    }
  };

  // Turn on live camera feeds safely
  const startCamera = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setShowCamera(true);
    } catch (err) {
      console.warn("Camera hardware access denied. Showing visual guide.");
      setErrorMsg("Unable to access front/back camera. Connect camera or drag/drop demo photos instead.");
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setShowCamera(false);
  };

  const captureFrame = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL("image/jpeg");
        stopCamera();
        uploadImageToServer(base64, "image/jpeg");
      }
    }
  };

  // Convert File Blobs into base64 and process
  const processImageBlob = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      uploadImageToServer(base64String, file.type);
    };
    reader.readAsDataURL(file);
  };

  // Trigger Backend Analysis
  const uploadImageToServer = async (base64WithPrefix: string, mimeType: string) => {
    setAnalyzing(true);
    setErrorMsg(null);
    setAnalyzingStep("Detecting product attributes via Gemini 3.5 Flash Lens...");

    const rawBase64 = base64WithPrefix.split(",")[1];

    try {
      // 1. Hit vision analyzer
      const analyzeRes = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: rawBase64, mimeType: mimeType })
      });

      if (!analyzeRes.ok) {
        throw new Error("Unable to analyze product visuals.");
      }

      const productInfo: AIProductInfo = await analyzeRes.json();
      
      setAnalyzingStep(`Comparing live prices for "${productInfo.productName}" on e-commerce sites...`);

      // 2. Hit price comparator
      const compareRes = await fetch("/api/gemini/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          productName: productInfo.productName,
          brand: productInfo.brand,
          category: productInfo.category,
          estimatedPrice: productInfo.estimatedOriginalPrice
        })
      });

      if (!compareRes.ok) {
        throw new Error("Failed compiling e-commerce list.");
      }

      const resultsData = await compareRes.json();
      
      onAnalysisSuccess(
        base64WithPrefix,
        productInfo,
        resultsData.deals,
        resultsData.insights
      );
      setTab("results");
    } catch (err: any) {
      console.error("Backend scan failed:", err);
      setErrorMsg("A network search error occurred. Check API key configurations and try again.");
    } finally {
      setAnalyzing(false);
      setAnalyzingStep("");
    }
  };

  // Trigger search by voice tags or barcodes
  const triggerTextSearch = async (text: string) => {
    setAnalyzing(true);
    setErrorMsg(null);
    setAnalyzingStep(`Searching comparison charts for: "${text}"...`);

    try {
      const compareRes = await fetch("/api/gemini/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName: text })
      });

      if (!compareRes.ok) throw new Error("Search failed.");
      const resultsData = await compareRes.json();

      // Create synthetic detected product info
      const productInfo: AIProductInfo = {
        productName: text,
        brand: "Identified Brand",
        category: "Fashion",
        color: "Mixed",
        modelNumber: "Search Item",
        description: `Direct match lookup for visual search tags: ${text}`,
        reviewSummary: "Gathered general online high satisfaction feedback statistics.",
        fakeDetectionRisk: "Low",
        fakeDetectionTips: "Inspect merchant reviews and store credentials when purchasing.",
        estimatedOriginalPrice: resultsData.deals[0]?.price || 80
      };

      onAnalysisSuccess(
        "https://images.unsplash.com/photo-1472851294608-062f824d296e?w=600&q=80", // store shelf background
        productInfo,
        resultsData.deals,
        resultsData.insights
      );
      setTab("results");
    } catch (err) {
      setErrorMsg("Failed to gather deals for text string. Try another product.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;
    const code = barcodeInput.trim();
    setShowBarcode(false);
    
    // Custom barcode mapping for famous products
    let resolvedProduct = `Product SKU-${code}`;
    if (code === "8806098124231") resolvedProduct = "Samsung OLED 4K TV";
    if (code === "194253392434") resolvedProduct = "Apple AirPods Pro G2";
    if (code === "4902505115140") resolvedProduct = "Pilot G2 Premium Gel Pen";

    triggerTextSearch(resolvedProduct);
  };

  // Drag-and-drop actions
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave" || e.type === "drop") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageBlob(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageBlob(e.target.files[0]);
    }
  };

  // Directly test using a high-quality preset e-commerce item
  const testDemoPreset = async (url: string, productName: string) => {
    setAnalyzing(true);
    setAnalyzingStep(`Loading high-resolution asset for "${productName}"...`);
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const file = new File([blob], "demo_product.jpg", { type: "image/jpeg" });
      processImageBlob(file);
    } catch (err) {
      // Direct pass as text fallback if graphic assets blockage occurs
      triggerTextSearch(productName);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      
      {/* Dynamic Progress Loader Panel */}
      {analyzing && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white/95 px-4 text-center backdrop-blur-md">
          <div className="relative mb-6 h-16 w-16">
            {/* Spinning radar visual element */}
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-slate-100 border-t-blue-600"></div>
            <div className="absolute inset-2 animate-ping rounded-full bg-blue-500/10"></div>
            <Camera className="absolute inset-0 m-auto h-6 w-6 text-blue-600 animate-pulse" />
          </div>
          <h3 className="font-display text-xl font-extrabold text-slate-950 mb-1.5 animate-pulse">Running Pulse Radar</h3>
          <p className="max-w-md text-slate-500 font-mono text-[11px] leading-relaxed">{analyzingStep}</p>
          <div className="mt-6 flex space-x-1.5">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.3s]"></span>
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.15s]"></span>
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500"></span>
          </div>
        </div>
      )}

      {/* Errors alert ticker */}
      {errorMsg && (
        <div className="mb-6 flex items-start space-x-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
          <div className="flex-1 text-xs font-semibold">{errorMsg}</div>
          <button onClick={() => setErrorMsg(null)} className="rounded p-1 hover:bg-rose-100 transition-colors">
            <X className="h-4 w-4 text-rose-700" />
          </button>
        </div>
      )}

      {/* Custom Barcode input modal drawer */}
      {showBarcode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl text-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-sm font-bold text-slate-900 flex items-center uppercase tracking-wider">
                <Barcode className="mr-2 h-4 w-4 text-blue-600" /> Barcode Simulator
              </h3>
              <button onClick={() => setShowBarcode(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleBarcodeSubmit}>
              <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                Enter an EAN/UPC product code to simulate barcode scans: 
                <span className="block font-mono text-blue-600 mt-1 font-bold">8806098124231 (Samsung OLED TV)</span>
                <span className="block font-mono text-blue-600 font-bold">194253392434 (AirPods Pro G2)</span>
              </p>
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="Enter numbers (e.g. 194253392434)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-blue-600 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                autoFocus
              />
              <div className="mt-5 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowBarcode(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors"
                >
                  Locate Deals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hero headline intro */}
      <div className="text-center mb-10 sm:mb-12">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Instantly Locate the <span className="text-blue-600">Cheapest Price</span> Online
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-slate-500 text-xs sm:text-sm leading-relaxed">
          Our advanced AI-powered product recognition scanner parses items, tracks web inventories, and computes the absolute lowest and fastest delivery rates for you.
        </p>
      </div>

      {/* Main interaction dashboard card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm relative overflow-hidden">
        {/* Subtle grid background accent */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: "radial-gradient(#000000 1px, transparent 1px)", backgroundSize: "16px 16px" }}></div>

        {/* View toggling zone (Camera vs drag-and-drop zone) */}
        {showCamera ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              playsInline
              muted
            />
            <div className="absolute top-4 right-4 flex space-x-2">
              <button
                onClick={stopCamera}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="absolute inset-x-0 bottom-6 flex justify-center">
              <button
                onClick={captureFrame}
                className="flex items-center space-x-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow"
              >
                <Camera className="h-4 w-4" />
                <span>Capture Photo</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl px-6 py-12 transition-all duration-200 ${
              dragActive 
                ? "border-blue-500 bg-blue-50/50" 
                : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
            }`}
          >
            <UploadCloud className="h-10 w-10 text-blue-600/80 mb-3 animate-pulse" />
            <h3 className="font-display text-sm font-bold text-slate-950 mb-1 text-center uppercase tracking-wide">
              Drag and drop product photos here
            </h3>
            <p className="text-slate-400 text-[11px] mb-5 text-center">
              Supports JPEG, PNG, galleries, or copy-paste screenshot snippets directly!
            </p>
            
            <label className="flex cursor-pointer items-center space-x-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition-all shadow-sm">
              <ImageIcon className="h-3.5 w-3.5 text-blue-400" />
              <span>Browse Image Gallery</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* Feature quick buttons */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-t border-slate-200 pt-6">
          <button
            onClick={startCamera}
            className="flex items-center justify-center space-x-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Camera className="h-4.5 w-4.5 text-blue-600" />
            <span>Use Device Camera</span>
          </button>

          <button
            onClick={toggleRecording}
            className={`flex items-center justify-center space-x-1.5 rounded-lg border py-2.5 text-xs font-bold transition-all cursor-pointer ${
              recording
                ? "border-amber-200 bg-amber-50 text-amber-800 font-extrabold"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {recording ? <MicOff className="h-4.5 w-4.5 animate-pulse text-amber-600" /> : <Mic className="h-4.5 w-4.5 text-indigo-500" />}
            <span>{recording ? "Speak Now..." : "Search with Voice"}</span>
          </button>

          <button
            onClick={() => setShowBarcode(true)}
            className="flex items-center justify-center space-x-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Barcode className="h-4.5 w-4.5 text-emerald-500" />
            <span>Scan EAN / Barcode</span>
          </button>
        </div>

        {/* Voice Speech transcript preview box if active */}
        {speechText && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-center text-blue-600 flex items-center justify-center space-x-1.5">
            <Zap className="h-3 w-3 animate-bounce" />
            <span>{speechText}</span>
          </div>
        )}

        {/* Info advice strip */}
        <div className="mt-4 rounded-lg bg-slate-50 border border-slate-100 px-4 py-2.5 text-center text-[10px] text-slate-500 flex items-center justify-center space-x-1.5">
          <Copy className="h-3 w-3 text-blue-500" />
          <span>Shortcut: Paste any image file or screenshot snippet directly from your system clipboard.</span>
        </div>
      </div>

      {/* Dynamic Grid of demo items for 1-click tests */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
            <Sparkles className="mr-1.5 h-3.5 w-3.5 text-blue-600 animate-pulse" /> One-Click Quick Test Preset Products
          </h4>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-mono text-[9px] text-slate-500 font-bold">Demo Arena</span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {DEMO_PRODUCTS.map((prod, index) => (
            <button
              key={index}
              onClick={() => testDemoPreset(prod.image, prod.name)}
              className="group relative text-left overflow-hidden rounded-xl border border-slate-200 bg-white p-2 hover:border-blue-500 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-50 mb-2">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-102"
                />
                <div className="absolute inset-0 bg-slate-900/10 transition-opacity opacity-0 group-hover:opacity-100 flex items-center justify-center">
                  <div className="rounded-lg bg-white/95 px-2.5 py-1 font-display text-[9px] font-extrabold text-blue-600 border border-blue-500/10 shadow-sm leading-none">
                    Test Live Scan
                  </div>
                </div>
              </div>
              <p className="font-bold text-xs text-slate-900 truncate px-1 py-0.5">{prod.name}</p>
              <span className="font-mono text-[9px] text-slate-400 px-1 font-bold">{prod.category}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
export default UploadSearch;
