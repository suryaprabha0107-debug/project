document.addEventListener("DOMContentLoaded", function () {
    const hourSelect = document.querySelector(".hours");
    const minuteSelect = document.querySelector(".minute");
    const ampmSelect = document.querySelector(".ampm");
    const setAlarmBtn = document.getElementById("setAlarmBtn");

    let isAlarmSet = false;
    let isRinging = false;

    // ===== Web Audio Setup =====
    let audioCtx;
    let alarmOscillator;

    function unlockAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            osc.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.01); // tiny sound to unlock
        }
    }

    function playAlarm() {
        if (!audioCtx) return;
        alarmOscillator = audioCtx.createOscillator();
        alarmOscillator.type = "square"; // beep sound
        alarmOscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // 440 Hz
        alarmOscillator.connect(audioCtx.destination);
        alarmOscillator.start();
        alarmOscillator.stop(audioCtx.currentTime + 5); // plays 5 seconds
    }

    function stopAlarm() {
        if (alarmOscillator) {
            alarmOscillator.stop();
            isRinging = false;
        }
    }

    // ===== Populate Hours =====
    for (let i = 1; i <= 12; i++) {
        const option = document.createElement("option");
        option.value = i < 10 ? `0${i}` : i;
        option.textContent = option.value;
        hourSelect.appendChild(option);
    }

    // ===== Populate Minutes =====
    for (let i = 0; i < 60; i++) {
        const option = document.createElement("option");
        option.value = i < 10 ? `0${i}` : i;
        option.textContent = option.value;
        minuteSelect.appendChild(option);
    }

    // ===== Populate AM/PM =====
    ["AM", "PM"].forEach(period => {
        const option = document.createElement("option");
        option.value = period;
        option.textContent = period;
        ampmSelect.appendChild(option);
    });

    // ===== Clock Update =====
    function updateClock() {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        let seconds = now.getSeconds();

        let displayHours = hours % 12 || 12;
        let ampm = hours >= 12 ? "PM" : "AM";
        displayHours = displayHours < 10 ? "0" + displayHours : displayHours;
        minutes = minutes < 10 ? "0" + minutes : minutes;
        seconds = seconds < 10 ? "0" + seconds : seconds;

        document.getElementById("time").textContent =
            `${displayHours}:${minutes}:${seconds} ${ampm}`;

        // ===== Alarm Check =====
        if (isAlarmSet && !isRinging) {
            let alarmHour = parseInt(hourSelect.value);
            let alarmMinute = parseInt(minuteSelect.value);
            let alarmPeriod = ampmSelect.value;

            // Convert to 24-hour format
            if (alarmPeriod === "PM" && alarmHour !== 12) alarmHour += 12;
            if (alarmPeriod === "AM" && alarmHour === 12) alarmHour = 0;

            if (hours === alarmHour && minutes === alarmMinute) {
                playAlarm(); // ✅ play alarm sound
                isRinging = true;
                alert("⏰ Alarm Ringing!");
            }
        }
    }

    // ===== Set / Clear Alarm Button =====
    setAlarmBtn.addEventListener("click", function () {
        unlockAudio(); // unlock audio first

        if (isAlarmSet) {
            // Clear alarm
            stopAlarm();
            isAlarmSet = false;
            isRinging = false;
            setAlarmBtn.textContent = "Set Alarm";
            alert("Alarm cleared");
        } else {
            // Set alarm
            isAlarmSet = true;
            isRinging = false;
            setAlarmBtn.textContent = "Clear Alarm";
            alert(`Alarm set for ${hourSelect.value}:${minuteSelect.value} ${ampmSelect.value}`);
        }
    });

    setInterval(updateClock, 1000);
    updateClock();
});