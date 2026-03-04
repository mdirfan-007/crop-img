import { useState, useRef, useCallback } from "react";

const CROP_SIZE = 200;
const MIN_CROP_SIZE = 80;

export default function ProfileForm() {
  const [form, setForm] = useState({ name: "", email: "" });
  const [imgSrc, setImgSrc] = useState(null);
  const [cropped, setCropped] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0, w: CROP_SIZE, h: CROP_SIZE });
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(null);
  const [dragStart, setDragStart] = useState(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [showCropper, setShowCropper] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileRef = useRef();
  const imgRef = useRef();
  const canvasRef = useRef();

  const onFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImgSrc(ev.target.result);
      setCrop({ x: 0, y: 0, w: CROP_SIZE, h: CROP_SIZE });
      setCropped(null);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
  };

  const onImgLoad = (e) => {
    setImgSize({ w: e.target.naturalWidth, h: e.target.naturalHeight });
  };

  const onMouseDown = (e) => {
    if (e.target.classList.contains("resize-handle")) return;
    e.preventDefault();
    setDragging(true);
    setDragStart({ x: e.clientX - crop.x, y: e.clientY - crop.y });
  };

  const onResizeStart = (e, position) => {
    e.preventDefault();
    e.stopPropagation();
    setResizing(position);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const onMouseMove = useCallback((e) => {
    if (!imgRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();

    if (dragging && dragStart) {
      const maxX = rect.width - crop.w;
      const maxY = rect.height - crop.h;
      const x = Math.max(0, Math.min(e.clientX - dragStart.x, maxX));
      const y = Math.max(0, Math.min(e.clientY - dragStart.y, maxY));
      setCrop(c => ({ ...c, x, y }));
    }

    if (resizing && dragStart) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      const newCrop = { ...crop };

      if (resizing.includes("n")) {
        const newH = Math.max(MIN_CROP_SIZE, crop.h - dy);
        const diff = crop.h - newH;
        newCrop.y = crop.y + diff;
        newCrop.h = newH;
      }
      if (resizing.includes("s")) {
        newCrop.h = Math.max(MIN_CROP_SIZE, crop.h + dy);
      }
      if (resizing.includes("w")) {
        const newW = Math.max(MIN_CROP_SIZE, crop.w - dx);
        const diff = crop.w - newW;
        newCrop.x = crop.x + diff;
        newCrop.w = newW;
      }
      if (resizing.includes("e")) {
        newCrop.w = Math.max(MIN_CROP_SIZE, crop.w + dx);
      }

      // Constrain to image bounds
      newCrop.x = Math.max(0, Math.min(newCrop.x, rect.width - newCrop.w));
      newCrop.y = Math.max(0, Math.min(newCrop.y, rect.height - newCrop.h));

      setCrop(newCrop);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  }, [dragging, resizing, dragStart, crop]);

  const onMouseUp = () => {
    setDragging(false);
    setResizing(null);
  };

  const applyCrop = () => {
    if (!imgRef.current || !canvasRef.current) return;
    const rect = imgRef.current.getBoundingClientRect();
    const scaleX = imgSize.w / rect.width;
    const scaleY = imgSize.h / rect.height;
    const canvas = canvasRef.current;
    canvas.width = CROP_SIZE;
    canvas.height = CROP_SIZE;
    const ctx = canvas.getContext("2d");
    const img = new window.Image();
    img.onload = () => {
      ctx.drawImage(
        img,
        crop.x * scaleX, crop.y * scaleY,
        crop.w * scaleX, crop.h * scaleY,
        0, 0, CROP_SIZE, CROP_SIZE
      );
      setCropped(canvas.toDataURL());
      setShowCropper(false);
    };
    img.src = imgSrc;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center font-serif">
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-sm w-full">
          <div className="w-24 h-24 rounded-full mx-auto mb-4 overflow-hidden border-4 border-amber-400">
            {cropped
              ? <img src={cropped} className="w-full h-full object-cover" />
              : <div className="w-full h-full bg-amber-100 flex items-center justify-center text-3xl">👤</div>
            }
          </div>
          <h2 className="text-2xl font-bold text-stone-800 mb-1">{form.name}</h2>
          <p className="text-stone-500 text-sm mb-6">{form.email}</p>
          <button onClick={() => setSubmitted(false)} className="text-sm text-amber-600 underline">Edit profile</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4" style={{ fontFamily: "'Georgia', serif" }}>
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-stone-800 mb-1">Your Profile</h1>
        <p className="text-stone-400 text-sm mb-8">Set up how others see you</p>

        {/* Avatar picker */}
        <div className="flex flex-col items-center mb-8">
          <div
            onClick={() => fileRef.current.click()}
            className="w-28 h-28 rounded-full border-4 border-dashed border-stone-200 hover:border-amber-400 cursor-pointer transition-all overflow-hidden flex items-center justify-center bg-stone-50 relative group"
          >
            {cropped
              ? <img src={cropped} className="w-full h-full object-cover" />
              : <div className="text-center text-stone-400 group-hover:text-amber-400 transition-colors">
                  <div className="text-3xl mb-1">📷</div>
                  <div className="text-xs font-medium">Upload photo</div>
                </div>
            }
            {cropped && (
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold">
                Change
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          {cropped && (
            <button onClick={() => setShowCropper(true)} className="mt-2 text-xs text-amber-600 hover:underline">Re-crop</button>
          )}
        </div>

        {/* Cropper modal */}
        {showCropper && imgSrc && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-5 w-full max-w-sm">
              <h3 className="text-sm font-semibold text-stone-700 mb-3">Drag to crop</h3>
              <div
                className="relative overflow-hidden rounded-xl select-none cursor-move"
                style={{ maxHeight: 320 }}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseUp}
              >
                <img
                  ref={imgRef}
                  src={imgSrc}
                  onLoad={onImgLoad}
                  className="w-full block pointer-events-none"
                  draggable={false}
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/50 pointer-events-none" />
                {/* Crop box */}
                <div
                  className="absolute border-2 border-amber-400 cursor-move box-border"
                  style={{ left: crop.x, top: crop.y, width: crop.w, height: crop.h, pointerEvents: "all" }}
                  onMouseDown={onMouseDown}
                >
                  {/* Clear center */}
                  {imgRef.current && (
                    <div className="absolute inset-0 overflow-hidden">
                      <img
                        src={imgSrc}
                        className="absolute pointer-events-none"
                        style={{
                          width: imgRef.current.getBoundingClientRect().width,
                          height: imgRef.current.getBoundingClientRect().height,
                          left: -crop.x,
                          top: -crop.y,
                        }}
                        draggable={false}
                      />
                    </div>
                  )}
                  {/* Rule of thirds lines */}
                  <div className="absolute inset-0 pointer-events-none" style={{ borderRight: "1px dashed rgba(251,191,36,0.5)", borderLeft: "1px dashed rgba(251,191,36,0.5)", backgroundImage: "linear-gradient(transparent calc(33% - 0.5px), rgba(251,191,36,0.4) calc(33%), rgba(251,191,36,0.4) calc(33% + 0.5px), transparent calc(33% + 1px), transparent calc(66% - 0.5px), rgba(251,191,36,0.4) calc(66%), rgba(251,191,36,0.4) calc(66% + 0.5px), transparent calc(66% + 1px))" }} />
                  
                  {/* Resize handles - corners */}
                  <div
                    className="resize-handle absolute w-4 h-4 border-2 border-amber-400 bg-white cursor-nwse-resize"
                    style={{ top: -2, left: -2, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "nw")}
                  />
                  <div
                    className="resize-handle absolute w-4 h-4 border-2 border-amber-400 bg-white cursor-nesw-resize"
                    style={{ top: -2, right: -2, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "ne")}
                  />
                  <div
                    className="resize-handle absolute w-4 h-4 border-2 border-amber-400 bg-white cursor-nesw-resize"
                    style={{ bottom: -2, left: -2, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "sw")}
                  />
                  <div
                    className="resize-handle absolute w-4 h-4 border-2 border-amber-400 bg-white cursor-nwse-resize"
                    style={{ bottom: -2, right: -2, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "se")}
                  />

                  {/* Resize handles - edges */}
                  <div
                    className="resize-handle absolute w-3 h-3 border-2 border-amber-400 bg-white cursor-ns-resize"
                    style={{ top: -2, left: "50%", marginLeft: -6, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "n")}
                  />
                  <div
                    className="resize-handle absolute w-3 h-3 border-2 border-amber-400 bg-white cursor-ns-resize"
                    style={{ bottom: -2, left: "50%", marginLeft: -6, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "s")}
                  />
                  <div
                    className="resize-handle absolute w-3 h-3 border-2 border-amber-400 bg-white cursor-ew-resize"
                    style={{ left: -2, top: "50%", marginTop: -6, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "w")}
                  />
                  <div
                    className="resize-handle absolute w-3 h-3 border-2 border-amber-400 bg-white cursor-ew-resize"
                    style={{ right: -2, top: "50%", marginTop: -6, pointerEvents: "all" }}
                    onMouseDown={(e) => onResizeStart(e, "e")}
                  />
                </div>
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <div className="flex gap-2 mt-4">
                <button onClick={() => setShowCropper(false)} className="flex-1 py-2 rounded-xl border border-stone-200 text-stone-500 text-sm hover:bg-stone-50 transition">Cancel</button>
                <button onClick={applyCrop} className="flex-1 py-2 rounded-xl bg-amber-400 text-white text-sm font-semibold hover:bg-amber-500 transition">Apply Crop</button>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">Full Name</label>
            <input
              type="text"
              required
              placeholder="Enter your full name"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 text-stone-800 text-sm transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">Email</label>
            <input
              type="email"
              required
              placeholder="email@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 text-stone-800 text-sm transition"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-stone-800 hover:bg-stone-900 text-white font-semibold text-sm transition mt-2"
          >
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}