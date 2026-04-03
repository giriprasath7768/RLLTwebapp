import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// --- THE 7 THEME COLORS ---
const StickerThemes = [
  '#00C0FF', '#00A638', '#3340CD', '#FAFA33',
  '#BB43B1', '#FE6D01', '#FE0005'
];

// --- LOOKUP TABLE ---
// [MDL, FCT, PHS, DAY, ART, SCHEDULE_VALUE_DAYS]
const RLLT_LOOKUP_TABLE = [
  [1, 1, 1, 30, "1m", 30], [1, 2, 1, 30, "4m", 30], [1, 3, 1, 30, "5m", 30], [1, 4, 1, 30, "12m", 30], [1, 5, 1, 30, "10m", 30],
  [1, 6, 1, 30, "14m", 30], [1, 7, 1, 30, "28m", 30], [1, 8, 1, 30, "30m", 30], [1, 9, 1, 30, "35m", 30], [1, 10, 1, 30, "49m", 30],
  [2, 1, 1, 30, "2h.30m", 30], [2, 2, 2, 60, "1h.15m", 30], [2, 3, 3, 90, "50m", 30], [2, 4, 4, 120, "40m", 30], [2, 5, 5, 150, "35m", 30],
  [2, 6, 6, 180, "30m", 30], [2, 7, 7, 210, "28m", 30], [2, 8, 8, 240, "25m", 30], [2, 9, 9, 270, "22m", 30], [2, 10, 10, 300, "20m", 30],
  [2, 11, 11, 330, "18m", 30], [2, 12, 12, 360, "15m", 30],
  [3, 1, 1, 40, "1m", 40], [3, 2, 1, 40, "3m", 40], [3, 3, 1, 40, "3m", 40], [3, 4, 1, 40, "10m", 40], [3, 5, 1, 40, "10m", 40],
  [3, 6, 1, 40, "11m", 40], [3, 7, 1, 40, "12m", 40], [3, 8, 1, 40, "20m", 40], [3, 9, 1, 40, "25m", 40], [3, 10, 1, 40, "26m", 40],
  [3, 11, 1, 40, "40m", 40],
  [4, 1, 1, 40, "1h.50m", 40], [4, 2, 2, 80, "58m", 40], [4, 3, 3, 120, "40m", 40], [4, 4, 4, 160, "35m", 40], [4, 5, 5, 200, "28m", 40],
  [4, 6, 7, 280, "23m", 40], [4, 7, 9, 360, "18m", 40],
  [5, 1, 1, 30, "2h.30m", 30], [5, 2, 2, 60, "1h.15m", 30], [5, 3, 3, 90, "55m", 30], [5, 4, 6, 180, "30m", 30], [5, 5, 12, 360, "20m", 30],
  [5, 6, 12, 3, "20m", 3]
];

// Reusable Wheel Picker (CSS scroll snap approach)
function NumberWheelPicker({ value, onChange, options, disabled = false, widthClass = "w-11" }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    // Scroll to active index on mount
    if (scrollRef.current) {
      const idx = options.indexOf(value);
      if (idx >= 0) {
        scrollRef.current.scrollTop = idx * 36; // 36px height per item
      }
    }
  }, [value, options]);

  const handleScroll = (e) => {
    if (disabled) return;
    const scrollTop = e.target.scrollTop;
    // Map scroll center position to index
    const index = Math.round(scrollTop / 36);
    if (options[index] && options[index] !== value) {
      onChange(options[index]);
    }
  };

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className={`${widthClass} h-9 ${disabled ? 'bg-[#E9ECEF]' : 'bg-[#F1F3F5]'} border border-[#CED4DA] rounded-lg overflow-y-scroll snap-y snap-mandatory no-scrollbar relative`}
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>
      {/* Spacer mapping to allow last item to snap fully to center doesn't strictly work smoothly with native scroll sometimes, but CSS snap solves it if padded */}
      {options.map((opt) => (
        <div key={opt} className="h-9 flex items-center justify-center snap-center shrink-0">
          <span className={`text-base font-extrabold ${disabled ? 'text-gray-400' : 'text-[#2C3E50]'}`}>
            {opt}
          </span>
        </div>
      ))}
    </div>
  );
}

// Reusable Preview Sticker Canvas Renderer
function BinaryAlignedSticker({ idText, taskText, color }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Fill background
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#000000';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const paddingX = width * 0.08;
    const availW = width * 0.84;

    // Calculate dynamic ID size
    let idSize = 80;
    ctx.font = `bold ${idSize}px sans-serif`;
    while (ctx.measureText(idText).width > availW && idSize > 5) {
      idSize--;
      ctx.font = `bold ${idSize}px sans-serif`;
    }

    // Calculate dynamic Task size
    let taskSize = 110;
    ctx.font = `bold ${taskSize}px sans-serif`;
    while (ctx.measureText(taskText).width > availW && taskSize > 5) {
      taskSize--;
      ctx.font = `bold ${taskSize}px sans-serif`;
    }

    const spacing = 15;
    const totalTextH = idSize + taskSize + spacing;
    const startY = (height - totalTextH) / 2 + idSize / 2;

    // Draw texts
    ctx.font = `bold ${idSize}px sans-serif`;
    ctx.fillText(idText, paddingX, startY);

    ctx.font = `bold ${taskSize}px sans-serif`;
    ctx.fillText(taskText, paddingX, startY + taskSize + spacing);

  }, [idText, taskText, color]);

  return (
    <canvas
      ref={canvasRef}
      width={1197}
      height={497}
      className="w-full h-auto aspect-[1197/497] rounded-xl shadow-inner object-cover border border-gray-100"
    />
  );
}

// Calculate Day Helper
function calculateDateDayCount(startMillis) {
  if (!startMillis) return 0;
  const start = new Date(startMillis);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffMillis = today.getTime() - start.getTime();
  const daysElapsed = Math.floor(diffMillis / (24 * 60 * 60 * 1000));
  const result = daysElapsed + 1;
  return result < 0 ? 0 : result;
}

export default function MainScreen() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);

  // SharedPreferences (Local Storage)
  const getStoredStr = (k, def) => localStorage.getItem(k) || def;
  const getStoredBool = (k, def) => localStorage.getItem(k) === 'true' || def;
  const getStoredNum = (k, def) => parseInt(localStorage.getItem(k)) || def;

  const [selectedIsi, setSelectedIsi] = useState(getStoredStr("selected_isi", "0"));
  const [selectedMdl, setSelectedMdl] = useState(getStoredStr("selected_mdl", "1"));
  const [selectedFct, setSelectedFct] = useState(getStoredStr("selected_fct", "1"));
  const [selectedNumberAfter, setSelectedNumberAfter] = useState(getStoredStr("selected_number_after", "0"));

  const initialColorIdx = getStoredNum("selected_color_index", 0);
  const [selectedColor, setSelectedColor] = useState(StickerThemes[Math.max(0, Math.min(initialColorIdx, StickerThemes.length - 1))]);

  const [isSubmitted, setIsSubmitted] = useState(getStoredBool("is_submitted", false));
  const [startDateMillis, setStartDateMillis] = useState(getStoredNum("start_date_millis", 0));
  const [capturedDayLimit, setCapturedDayLimit] = useState(getStoredNum("captured_day_limit", 30));

  const [tick, setTick] = useState(Date.now());
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // New states for Profile Dropdown & Password Modal
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pinChangeError, setPinChangeError] = useState("");
  const [pinChangeSuccess, setPinChangeSuccess] = useState(false);

  // Cloud Sync Effect (Debounced fallback to local)
  useEffect(() => {
    if (!isDataLoaded || !currentUser) return;

    localStorage.setItem("selected_isi", selectedIsi);
    localStorage.setItem("selected_mdl", selectedMdl);
    localStorage.setItem("selected_fct", selectedFct);
    localStorage.setItem("selected_number_after", selectedNumberAfter);
    localStorage.setItem("selected_color_index", StickerThemes.indexOf(selectedColor).toString());
    localStorage.setItem("is_submitted", isSubmitted.toString());
    localStorage.setItem("start_date_millis", startDateMillis.toString());
    localStorage.setItem("captured_day_limit", capturedDayLimit.toString());

    if (localStorage.getItem("role") === "superadmin") return;

    const timeoutId = setTimeout(() => {
      const payload = {
        user_id: currentUser.id,
        selected_isi: selectedIsi,
        selected_mdl: selectedMdl,
        selected_fct: selectedFct,
        selected_number_after: selectedNumberAfter,
        selected_color_index: Math.max(0, StickerThemes.indexOf(selectedColor)),
        is_submitted: Boolean(isSubmitted),
        start_date_millis: Number(startDateMillis),
        captured_day_limit: Number(capturedDayLimit)
      };

      fetch('/api/stickers/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(err => console.error("Sync backup failed:", err));

    }, 500);

    return () => clearTimeout(timeoutId);
  }, [selectedIsi, selectedMdl, selectedFct, selectedNumberAfter, selectedColor, isSubmitted, startDateMillis, capturedDayLimit, isDataLoaded, currentUser]);

  // Auth & Cloud Load Effect
  useEffect(() => {
    const existingUser = localStorage.getItem('appUser');
    if (existingUser) {
      const user = JSON.parse(existingUser);
      setCurrentUser(user);

      fetch(`/api/stickers/${user.id}`)
        .then(async res => {
          if (res.status === 404 || res.status === 401) {
            if (localStorage.getItem('role') === 'superadmin') {
               return {};
            }
            localStorage.removeItem('appUser');
            localStorage.removeItem('isAuthenticated');
            navigate('/auth', { replace: true });
            throw new Error("Session invalid, auto-logged out.");
          }
          if (!res.ok) throw new Error("Load error");
          return res.json();
        })
        .then(data => {
          if (data && data.user_id) {
            setSelectedIsi(data.selected_isi || "0");
            setSelectedMdl(data.selected_mdl || "1");
            setSelectedFct(data.selected_fct || "1");
            setSelectedNumberAfter(data.selected_number_after || "0");
            const colorIdx = data.selected_color_index || 0;
            setSelectedColor(StickerThemes[Math.max(0, Math.min(colorIdx, StickerThemes.length - 1))]);
            setIsSubmitted(data.is_submitted || false);
            setStartDateMillis(data.start_date_millis || 0);
            setCapturedDayLimit(data.captured_day_limit || 30);
          }
          setIsDataLoaded(true);
        })
        .catch(err => {
          console.error("Failed to fetch cloud sticker data:", err);
          setIsDataLoaded(true);
        });
    } else {
      navigate('/auth', { replace: true });
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/auth', { replace: true });
  };

  const handleChangePin = async (e) => {
    e.preventDefault();
    if (oldPin.length !== 4 || newPin.length !== 4) {
      setPinChangeError("Both MPINs must be exactly 4 digits.");
      return;
    }
    setPinChangeError("");
    try {
      const resp = await fetch('/api/users/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUser.email, old_pin: oldPin, new_pin: newPin })
      });
      if (!resp.ok) {
        let errStr = "Failed to change MPIN";
        try {
          const dat = await resp.json();
          if (dat.detail) errStr = dat.detail;
        } catch (e) { }
        throw new Error(errStr);
      }
      setPinChangeSuccess(true);
      setTimeout(() => {
        setShowChangePinModal(false);
        setPinChangeSuccess(false);
        setOldPin("");
        setNewPin("");
      }, 2000);
    } catch (err) {
      setPinChangeError(err.message);
    }
  };

  // Tick effect
  useEffect(() => {
    const interval = setInterval(() => setTick(Date.now()), 5000);
    return () => clearInterval(interval);
  }, []);

  // Fct Options
  const fctOptions = useMemo(() => {
    const m = parseInt(selectedMdl) || 1;
    return [...new Set(RLLT_LOOKUP_TABLE.filter(t => t[0] === m).map(t => t[1].toString()))];
  }, [selectedMdl]);

  useEffect(() => {
    if (!isSubmitted && !fctOptions.includes(selectedFct)) {
      setSelectedFct(fctOptions[0] || "1");
    }
  }, [fctOptions, selectedFct, isSubmitted]);

  // Table Entry
  const entry = useMemo(() => {
    const m = parseInt(selectedMdl) || 1;
    const f = parseInt(selectedFct) || 1;
    return RLLT_LOOKUP_TABLE.find(t => t[0] === m && t[1] === f);
  }, [selectedMdl, selectedFct]);

  const totalPhs = entry ? entry[2] : 1;
  const dayLimit = entry ? entry[3] : 30;
  const artValue = entry ? entry[4] : "";
  const scheduleValue = entry ? entry[5] : 30;

  const effectiveDayLimit = isSubmitted ? capturedDayLimit : dayLimit;

  // Day Tracking
  const currentTrackingDay = useMemo(() => {
    if (!isSubmitted) return 0;
    const day = calculateDateDayCount(startDateMillis);
    return day > effectiveDayLimit ? 0 : day;
  }, [isSubmitted, startDateMillis, effectiveDayLimit, tick]);

  // Phs Calculation
  const currentPhs = useMemo(() => {
    if (!isSubmitted || currentTrackingDay === 0) return "1";
    const calculatedPhs = Math.floor((currentTrackingDay - 1) / scheduleValue) + 1;
    return Math.min(calculatedPhs, totalPhs).toString();
  }, [isSubmitted, currentTrackingDay, scheduleValue, totalPhs]);

  // Auto reset effect
  useEffect(() => {
    if (isSubmitted) {
      const day = calculateDateDayCount(startDateMillis);
      if (day > capturedDayLimit || (startDateMillis !== 0 && day === 0)) {
        setIsSubmitted(false);
        setStartDateMillis(0);
        setCapturedDayLimit(30);
      }
    }
  }, [isSubmitted, startDateMillis, capturedDayLimit, tick]);

  const isFinished = isSubmitted && currentTrackingDay === 0;
  const daySuffix = currentTrackingDay === 0 ? "" : ` DAY ${currentTrackingDay}`;
  const stickerIdText = `RLLT-MDL${selectedMdl} FCT${selectedFct} PHS${currentPhs}${daySuffix}`;

  const stickerTaskText = useMemo(() => {
    const isiPart = selectedIsi === "0" ? "" : `${selectedIsi} `;
    const base = `${isiPart}DONE 😊 😊 😊 😊 😊 ✅`;
    return selectedNumberAfter === "0" ? base : `${base}${selectedNumberAfter}`;
  }, [selectedIsi, selectedNumberAfter]);

  const handleSubmit = () => {
    if (isFinished) {
      setIsSubmitted(false);
      setStartDateMillis(0);
      setCapturedDayLimit(30);
    } else {
      if (!isSubmitted) {
        const now = Date.now();
        setIsSubmitted(true);
        setStartDateMillis(now);
        setCapturedDayLimit(dayLimit);
        // Toast in React standard
        alert("Know Be Do");
      }
    }
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setSelectedMdl("1");
    // selectedFct will auto-update or can be set to "1"
    setSelectedFct("1");
    setStartDateMillis(0);
    setCapturedDayLimit(30);
  };

  const generateCanvasContent = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1197;
    canvas.height = 497;
    const ctx = canvas.getContext('2d');

    // Draw directly exactly like Native
    ctx.fillStyle = selectedColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000000';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const paddingX = canvas.width * 0.08;
    const availW = canvas.width * 0.84;

    let idSize = 120;
    ctx.font = `bold ${idSize}px sans-serif`;
    while (ctx.measureText(stickerIdText).width > availW && idSize > 5) { idSize -= 2; ctx.font = `bold ${idSize}px sans-serif`; }

    let taskSize = 160;
    ctx.font = `bold ${taskSize}px sans-serif`;
    while (ctx.measureText(stickerTaskText).width > availW && taskSize > 5) { taskSize -= 2; ctx.font = `bold ${taskSize}px sans-serif`; }

    const spacing = 30;
    const totalTextH = idSize + taskSize + spacing;
    const startY = (canvas.height - totalTextH) / 2 + idSize / 2;

    ctx.font = `bold ${idSize}px sans-serif`;
    ctx.fillText(stickerIdText, paddingX, startY);

    ctx.font = `bold ${taskSize}px sans-serif`;
    ctx.fillText(stickerTaskText, paddingX, startY + taskSize + spacing);

    return canvas;
  };

  const handleDownload = (showToast = true) => {
    const canvas = generateCanvasContent();
    const imgData = canvas.toDataURL("image/png");
    const link = document.createElement('a');
    link.href = imgData;
    link.download = `RLLT_Sticker_${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (showToast) alert("Saved sticker to Downloads");
  };

  const handleShare = async () => {
    const canvas = generateCanvasContent();
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `RLLT_Sticker_${Date.now()}.png`, { type: 'image/png' });

      if (navigator.share) {
        // canShare is not available on some browsers, so we check safely
        const canShare = navigator.canShare ? navigator.canShare({ files: [file] }) : true;
        if (canShare) {
          try {
            await navigator.share({
              title: 'RLLT Sticker',
              files: [file]
            });
            return; // Success
          } catch (error) {
            console.error('Error sharing:', error);
            if (error.name === 'AbortError') return; // User cancelled
          }
        }
      }

      // Fallback
      handleDownload(false);
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      if (isMobile) {
        window.location.href = "whatsapp://send?text=" + encodeURIComponent("Here is my RLLT sticker! Please attach the downloaded image.");
      } else {
        alert("Direct sharing not supported on this device. Sticker downloaded. Please send it manually.");
        window.open("https://web.whatsapp.com/", "_blank");
      }
    }, 'image/png');
  };

  return (
    <div className="flex flex-col h-full bg-[#F0F2F5] min-h-screen items-center justify-center p-4">

      <div className="w-full max-w-lg bg-white rounded-3xl p-4 shadow-xl flex flex-col gap-4">

        {/* Welcome Header */}
        {currentUser && (
          <div className="w-full flex items-center justify-between bg-white text-[#21274F] rounded-full px-2 sm:px-4 py-2.5 shadow-sm border border-gray-100 relative">
            <div className="flex flex-1 min-w-0 items-center space-x-2 sm:space-x-3 overflow-visible relative">
              <div
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="border border-[#21274F] rounded-full p-1 flex-shrink-0 cursor-pointer hover:bg-gray-100 transition-colors"
                title="Profile Options"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>

              {showProfileMenu && (
                <div className="absolute top-10 left-0 bg-white border border-gray-200 shadow-xl rounded-lg w-40 z-[60] overflow-hidden">
                  <button
                    onClick={() => { setShowProfileMenu(false); setShowChangePinModal(true); setOldPin(''); setNewPin(''); setPinChangeError(''); setPinChangeSuccess(false); }}
                    className="w-full text-left px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-indigo-600 transition-colors"
                  >
                    Change MPIN
                  </button>
                </div>
              )}

              <span className="font-semibold text-[11px] sm:text-sm truncate">
                Hi! {currentUser.username.substring(0, 8).toUpperCase()}... Welcome Back!
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="text-[#4b55c6] hover:text-[#3d45aa] text-xs sm:text-sm font-semibold bg-gray-50 border border-gray-200 px-3 sm:px-4 py-1.5 rounded-full transition-colors flex-shrink-0 ml-1 sm:ml-2 shadow-sm"
            >
              Logout
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-row items-center w-full justify-between sm:justify-center sm:gap-8 bg-gray-50 p-2 sm:p-0 sm:bg-transparent rounded-xl">
          <div className="w-10 h-10 sm:w-[50px] sm:h-[50px] rounded-full bg-white flex items-center justify-center overflow-hidden shadow-sm">
            <img src="/rllt_logo.png" alt="Logo" className="w-[85%] h-[85%] object-contain" />
          </div>
          <span className="text-[15px] sm:text-[19px] font-extrabold text-[#2C3E50] tracking-tight">RLLT-DAILY-ISI</span>
          <NumberWheelPicker
            value={selectedIsi}
            onChange={setSelectedIsi}
            options={["0", "1", "2", "3", "4", "5"]}
            widthClass="w-10 sm:w-11"
          />
        </div>

        {/* Canvas Preview */}
        <BinaryAlignedSticker idText={stickerIdText} taskText={stickerTaskText} color={selectedColor} />

        {/* Control Panel */}
        <div className="bg-[#F8F9FA] border border-[#E9ECEF] rounded-2xl p-4 flex flex-col gap-4">

          {/* Able Again */}
          <div className="flex w-full items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400">I AM ABLE AGAIN</span>
            <NumberWheelPicker value={selectedNumberAfter} onChange={setSelectedNumberAfter} options={["0", "1", "2", "3", "4", "5"]} widthClass="w-11" />
          </div>

          {/* Table Card */}
          <div className="border border-[#CED4DA] rounded-xl p-1.5 sm:p-2 bg-white flex flex-col w-full">
            <div className="flex w-full px-1 sm:px-2 gap-1">
              <div className="flex-[1] text-center text-[8px] sm:text-[10px] font-extrabold text-gray-500">MDL</div>
              <div className="flex-[1] text-center text-[8px] sm:text-[10px] font-extrabold text-gray-500">FCT</div>
              <div className="flex-[1] text-center text-[8px] sm:text-[10px] font-extrabold text-gray-500">PHS</div>
              <div className="flex-[1] text-center text-[8px] sm:text-[10px] font-extrabold text-gray-500">DAY</div>
              <div className="flex-[1.5] flex justify-center items-center gap-1 text-[8px] sm:text-[10px] font-extrabold text-gray-500">
                <span>Confirm</span>
                <button onClick={handleReset} className="text-red-500 bg-red-50 hover:bg-red-100 rounded px-1.5 py-0.5 cursor-pointer" title="Reset Selection">↺</button>
              </div>
            </div>
            <div className="h-2" />
            <div className="flex w-full items-center px-1 sm:px-2 gap-1">
              <div className="flex-[1] flex justify-center">
                <NumberWheelPicker value={selectedMdl} onChange={setSelectedMdl} options={["1", "2", "3", "4", "5"]} widthClass="w-[36px] sm:w-[40px]" disabled={isSubmitted && !isFinished} />
              </div>
              <div className="flex-[1] flex justify-center">
                <NumberWheelPicker value={selectedFct} onChange={setSelectedFct} options={fctOptions} widthClass="w-[36px] sm:w-[40px]" disabled={isSubmitted && !isFinished} />
              </div>
              <div className="flex-[1] text-center text-xs sm:text-sm font-bold text-[#2C3E50]">{totalPhs}</div>
              <div className="flex-[1] text-center text-xs sm:text-sm font-bold text-[#2C3E50]">{effectiveDayLimit}</div>
              <div className="flex-[1.5] flex justify-center items-center">
                <button
                  onClick={handleSubmit}
                  className={`w-full mx-1 h-9 rounded-lg flex items-center justify-center font-bold text-[9px] sm:text-[10px] text-white ${isSubmitted && !isFinished ? 'bg-[#27AE60]' : 'bg-[#3498DB]'}`}
                >
                  {isSubmitted && !isFinished ? "SUBMITTED" : "SUBMIT"}
                </button>
              </div>
            </div>
          </div>

          <div className="w-full text-center text-[10px] sm:text-xs font-bold text-[#2C3E50]">
            EACH PHASE IS {scheduleValue} DAYS-ART {artValue}
          </div>

          <div
            className="w-full rounded-2xl p-[10px] border-4 flex justify-center items-center bg-white"
            style={{ borderColor: selectedColor }}
          >
            <span className="text-[11px] sm:text-[13px] font-extrabold text-[#2C3E50] whitespace-nowrap">I Am Choosing 7TN Truth-GPS</span>
          </div>

          {/* Theme Colors */}
          <div className="flex w-full justify-between overflow-x-auto gap-2 py-1 no-scrollbar pb-2">
            {StickerThemes.map(color => (
              <div
                key={color}
                onClick={() => setSelectedColor(color)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full cursor-pointer flex-shrink-0 transition-transform active:scale-90"
                style={{
                  backgroundColor: color,
                  border: selectedColor === color ? '3px solid black' : 'none'
                }}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="flex w-full gap-3 mt-1">
            <button
              onClick={() => {
                if (currentTrackingDay === 0 && !isSubmitted) alert("Please select a new MDL/FCT and Submit");
                else handleDownload(true);
              }}
              className="flex-1 h-14 bg-[#3498DB] rounded-xl text-white font-bold text-sm flex items-center justify-center shadow"
            >
              DOWNLOAD
            </button>
            <button
              onClick={() => {
                if (currentTrackingDay === 0 && !isSubmitted) alert("Please select a new MDL/FCT and Submit");
                else handleShare();
              }}
              className="flex-1 h-14 bg-[#25D366] rounded-xl text-white font-bold text-sm flex items-center justify-center shadow"
            >
              WHATSAPP
            </button>
          </div>

        </div>
      </div>

      {/* Change MPIN Modal */}
      {showChangePinModal && (
        <div className="fixed inset-0 bg-black/40 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl relative">
            <button
              onClick={() => setShowChangePinModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl leading-none"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">Change MPIN</h2>

            {pinChangeSuccess ? (
              <div className="text-green-600 font-bold text-center py-6 flex flex-col items-center">
                <div className="text-4xl mb-4">✅</div>
                MPIN Successfully Updated!<br /><span className="text-sm font-normal text-gray-500 mt-2">Closing automatically...</span>
              </div>
            ) : (
              <form onSubmit={handleChangePin} className="flex flex-col gap-4">
                {pinChangeError && <div className="text-red-500 text-sm font-medium text-center animate-pulse bg-red-50 p-2 rounded-lg">{pinChangeError}</div>}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Current MPIN</label>
                  <input
                    type="password" inputMode="numeric" maxLength={4}
                    value={oldPin} onChange={e => setOldPin(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full text-center tracking-[1em] text-lg px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="****"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">New 4-Digit MPIN</label>
                  <input
                    type="password" inputMode="numeric" maxLength={4}
                    value={newPin} onChange={e => setNewPin(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full text-center tracking-[1em] text-lg px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white"
                    placeholder="****"
                  />
                </div>
                <button type="submit" className="mt-4 w-full bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold py-3.5 rounded-lg transition-colors active:scale-95 shadow-md">
                  Update Password
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
