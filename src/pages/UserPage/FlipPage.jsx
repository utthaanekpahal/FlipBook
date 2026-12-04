import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import HTMLFlipBook from "react-pageflip";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import useApiLoader from "../../hook/useApiLoader";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function FlipPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, execute } = useApiLoader();

const selectedBook = location.state?.book;
const pdf = selectedBook?.fileUrl;

  const [pages, setPages] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
const [totalPageCount, setTotalPageCount] = useState(0);
  const bookRef = useRef(null);
  const containerRef = useRef(null);
  const flipSoundRef = useRef(null);

  const [zoom, setZoom] = useState(1);

  // =========================
  // ZOOM + TOUCH HANDLING
  // =========================
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let lastDistance = null;

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        setZoom((z) =>
          e.deltaY < 0 ? Math.min(z + 0.1, 2.5) : Math.max(z - 0.1, 0.6)
        );
      }
    };

    const getDistance = (t1, t2) => {
      const dx = t1.clientX - t2.clientX;
      const dy = t1.clientY - t2.clientY;
      return Math.sqrt(dx * dx + dy * dy);
    };

    const handleTouchStart = (e) => {
      if (e.touches.length === 2) {
        lastDistance = getDistance(e.touches[0], e.touches[1]);
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length === 2 && lastDistance !== null) {
        const newDistance = getDistance(e.touches[0], e.touches[1]);
        const diff = newDistance - lastDistance;

        if (Math.abs(diff) > 5) {
          setZoom((z) => {
            const next = diff > 0 ? z + 0.03 : z - 0.03;
            return Math.min(2.5, Math.max(0.6, next));
          });

          lastDistance = newDistance;
        }

        e.preventDefault();
      }
    };

    const handleTouchEnd = () => {
      lastDistance = null;
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd);

    return () => {
      el.removeEventListener("wheel", handleWheel);
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  // =========================
  // LOAD PDF
  // =========================
  useEffect(() => {
    flipSoundRef.current = new Audio("/oxidvideos-page-flip-1-178322.mp3");
    flipSoundRef.current.volume = 0.6;

    if (pdf) loadPDF();

    return () => {
      flipSoundRef.current?.pause();
    };
  }, [pdf]);

   const renderPDFPage = async (pdfDoc, pageNumber) => {
    const page = await pdfDoc.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1.2 });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
      canvasContext: context,
      viewport,
    }).promise;

    return canvas.toDataURL("image/webp", 0.9);
  };

 
const loadPDF = async () => {
  let pdfDoc;

  try {
    pdfDoc = await pdfjsLib.getDocument({
      url: pdf,
      rangeChunkSize: 65536,
    }).promise;

    const total = Math.min(pdfDoc.numPages, 30);

    if (total < 2) {
      throw new Error("PDF must have at least 2 pages");
    }

    // Immediately create all page placeholders
    setTotalPageCount(total);
    setPages(Array(total).fill(null));

    // Render first page immediately
    const firstPage = await renderPDFPage(pdfDoc, 1);

    setPages((prev) => {
      const updated = [...prev];
      updated[0] = firstPage;
      return updated;
    });

    // Render remaining pages in background
    for (let i = 2; i <= total; i++) {
      const pageImage = await renderPDFPage(pdfDoc, i);

      setPages((prev) => {
        const updated = [...prev];
        updated[i - 1] = pageImage;
        return updated;
      });
    }

  } catch (err) {
    console.error("PDF Loading Error:", err);
    alert("Unable to load PDF: " + err.message);
  }
};

  const playFlipSound = () => {
    if (flipSoundRef.current) {
      flipSoundRef.current.currentTime = 0;
      flipSoundRef.current.play().catch(() => {});
    }
  };

  const flipPrev = () => bookRef.current?.pageFlip()?.flipPrev();
  const flipNext = () => bookRef.current?.pageFlip()?.flipNext();

  const totalPages = totalPageCount;

  const progress =
    totalPages > 0
      ? Math.round((currentPage / (totalPages - 1)) * 100)
      : 0;

  const enterFullScreen = () => {
    const el = containerRef.current;

    if (!el) return;

    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const zoomIn = () => setZoom((z) => Math.min(z + 0.2, 2.5));
  const zoomOut = () => setZoom((z) => Math.max(z - 0.2, 0.6));
  const resetZoom = () => setZoom(1);

  return (
    <div
      ref={containerRef}
      className="lg:h-[82.5vh] sm:h-[75vh] h-[75vh] flex flex-col lg:ml-[30px] rounded-xl overflow-hidden bg-gradient-to-br from-[#fff7f0] via-[#fffaf5] to-[#f7efe7]"
    >
    {loading ? (
  <div className="flex justify-center lg:mt-[12%] sm:mt-[43%] mt-[37%] py-20">
    <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md">
      <div className="w-5 h-5 border-2 border-[#572C10]/20 border-t-[#572C10] rounded-full animate-spin"></div>
      <span className="text-[#572C10] font-medium">
        Loading Book...
      </span>
    </div>
  </div>
) : (
  <>
          {pages.length > 0 && (
            <div className="px-4 sm:px-6 pt-3">
              <div className="flex justify-between text-xs text-[#3b2414] mb-1">
                <span>
                  Page {currentPage + 1} / {totalPages}
                </span>
                <span>{progress > 100 ? 100 : progress}%</span>
              </div>

              <div className="h-2 bg-[#eadfd3] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#99582A] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* =========================
              ZOOM WRAPPER
          ========================= */}
          <div
            className="flex-1 mt-[10px] flex justify-center items-center overflow-hidden"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "center",
              transition: "transform 0.2s ease",
              touchAction: "pan-y",
            }}
          >
            <div style={{ touchAction: "pan-y" }}>
              {pages.length > 0 && (
               <HTMLFlipBook
  ref={bookRef}
  width={340}
  height={460}
  minWidth={280}
  maxWidth={380}
  minHeight={380}
  maxHeight={520}
  size="stretch"
  showCover={true}
  drawShadow={true}
  maxShadowOpacity={0.6}
  flippingTime={900}

  // ✅ LEFT + RIGHT PAGE VIEW
  usePortrait={false}

  // ✅ DRAG ONLY FLIP CONTROL
  useMouseEvents={true}
  mobileScrollSupport={false}
  swipeDistance={25}

  // 🔥 IMPORTANT FIX
  disableFlipByClick={false}
  clickEventForward={false}

  startPage={0}

  onChangeState={(e) => {
    if (e.data === "flipping") playFlipSound();
  }}
  onFlip={(e) => setCurrentPage(e.data)}
>
               {Array.from({ length: totalPageCount }, (_, index) => (
  <div
    key={index}
    className="bg-white flex items-center justify-center border border-[#eadfd3] overflow-hidden"
  >
    {pages[index] ? (
      <img
        src={pages[index]}
        alt={`Page ${index + 1}`}
        draggable={false}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          pointerEvents: "none",
        }}
      />
    ) : (
      <span className="text-sm text-gray-400">
        Loading page...
      </span>
    )}
  </div>
))}
                </HTMLFlipBook>
              )}
            </div>
          </div>

          {/* =========================
              CONTROLS (UNCHANGED)
          ========================= */}
          <div className="shrink-0 bg-white/90 backdrop-blur-md border-t border-[#eadfd3] py-3">
            <div className="flex justify-center items-center gap-3 flex-wrap">
              <button onClick={zoomOut} className="px-3 py-2 rounded-lg text-sm font-bold bg-gray-200 hover:bg-gray-300">➖</button>
              <button onClick={resetZoom} className="px-3 py-2 rounded-lg text-sm font-semibold bg-yellow-500 text-white">Reset</button>
              <button onClick={zoomIn} className="px-3 py-2 rounded-lg text-sm font-bold bg-gray-200 hover:bg-gray-300">➕</button>

              <button onClick={enterFullScreen} className="px-5 py-2 rounded-xl text-sm font-semibold bg-black text-white hover:scale-105">
                Reader
              </button>

              <button onClick={flipPrev} disabled={currentPage === 0} className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#99582A] text-white">
                ⬅ Prev
              </button>

              <button onClick={() => navigate(-1)} className="px-5 py-2 rounded-xl text-sm font-semibold bg-blue-500 text-white">
                Back
              </button>

              <button onClick={flipNext} disabled={
  currentPage >= totalPages - 1 ||
  !pages[currentPage + 1]
} className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#99582A] text-white">
                Next ➡
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default FlipPage;