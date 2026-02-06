// عناصر DOM
const pumpButton = document.getElementById('pumpButton');
const piston = document.getElementById('piston');
const waterLevel = document.getElementById('waterLevel');
const waterJet = document.getElementById('waterJet');
const gaugeNeedle = document.getElementById('gaugeNeedle');
const pressureValue = document.getElementById('pressureValue');
const progressBar = document.getElementById('progressBar');
const waterPercent = document.getElementById('waterPercent');
const pumpCountElement = document.getElementById('pumpCount');
const flowRateElement = document.getElementById('flowRate');
const totalWaterElement = document.getElementById('totalWater');
const temperatureElement = document.getElementById('temperature');
const statusMessage = document.getElementById('statusMessage');
const volcanoEffect = document.getElementById('volcanoEffect');
const timerElement = document.getElementById('timer');

// متغيرات اللعبة
let isPumping = false;
let waterHeight = 0; // 0-400px
let pressure = 0; // 0-100
let pumpCount = 0;
let totalWater = 0; // لتر
let flowRate = 0;
let temperature = 20; // درجة حرارة
let gameTime = 0;
let gameActive = true;
let pistonPosition = 0; // 0-400 (من الأسفل)
let isPistonMovingUp = false;
let pumpInterval;
let lastPumpTime = 0;
let particles = [];

// تهيئة اللعبة
function initGame() {
    console.log("🎮 لعبة مضخة الماء البركانية - جاهزة!");
    updateDisplay();
    gameLoop();
    
    // تعيين موضع المكبس الابتدائي (أسفل الأنبوب)
    piston.style.bottom = '0px';
    pistonPosition = 0;
    
    // تعيين مستوى الماء الابتدائي
    waterLevel.style.height = '0px';
    waterHeight = 0;
}

// تحديث العرض
function updateDisplay() {
    // تحديث مستوى الماء
    waterLevel.style.height = waterHeight + 'px';
    
    // تحديث موقع المكبس
    piston.style.bottom = pistonPosition + 'px';
    
    // تحديث مقياس الضغط
    const needleRotation = -90 + (pressure / 100) * 180;
    gaugeNeedle.style.transform = `rotate(${needleRotation}deg)`;
    
    // تحديث القيم الرقمية
    pressureValue.textContent = Math.round(pressure);
    const percent = Math.min((waterHeight / 400) * 100, 100);
    progressBar.style.width = percent + '%';
    waterPercent.textContent = Math.round(percent) + '%';
    pumpCountElement.textContent = pumpCount;
    flowRateElement.textContent = flowRate.toFixed(1);
    totalWaterElement.textContent = totalWater.toFixed(2);
    temperatureElement.textContent = Math.round(temperature);
    
    // تحديث رسالة الحالة
    updateStatusMessage();
    
    // تحديث تيار الماء إذا كان هناك ضغط
    if (pressure > 30 && waterHeight > 200) {
        waterJet.style.height = (pressure / 3) + 'px';
        waterJet.style.opacity = '0.8';
        
        // إضافة تأثير رذاذ
        if (Math.random() < 0.3) {
            createWaterSpray();
        }
    } else {
        waterJet.style.opacity = '0';
    }
    
    // زيادة الحرارة مع الضغط
    if (pressure > 50) {
        temperature = 20 + (pressure - 50);
    }
    
    // تغيير لون الماء حسب الحرارة
    if (temperature > 80) {
        waterLevel.style.background = 'linear-gradient(to top, #ff5500, #ff3300, #ff0000)';
        waterLevel.style.boxShadow = 'inset 0 0 40px rgba(255, 100, 0, 0.9)';
    } else if (temperature > 50) {
        waterLevel.style.background = 'linear-gradient(to top, #ffaa00, #ff8800, #ff6600)';
        waterLevel.style.boxShadow = 'inset 0 0 35px rgba(255, 150, 0, 0.8)';
    } else {
        waterLevel.style.background = 'linear-gradient(to top, #0066ff, #0099ff, #00aaff)';
        waterLevel.style.boxShadow = 'inset 0 0 30px rgba(0, 100, 255, 0.8)';
    }
}

// تحديث رسالة الحالة
function updateStatusMessage() {
    if (pressure >= 100) {
        statusMessage.innerHTML = "🌋 <strong>انفجار بركاني!</strong> الماء يغلي وينفجر!";
        statusMessage.style.color = "#ff0000";
        statusMessage.style.background = "rgba(255, 50, 0, 0.3)";
        triggerVolcanoEruption();
    } else if (pressure > 80) {
        statusMessage.innerHTML = "🔥 <strong>خطر!</strong> الماء يغلي! استمر!";
        statusMessage.style.color = "#ff5500";
        statusMessage.style.background = "rgba(255, 100, 0, 0.3)";
        shakePipe();
    } else if (pressure > 60) {
        statusMessage.innerHTML = "⚡ <strong>ممتاز!</strong> الضغط مرتفع جداً!";
        statusMessage.style.color = "#ffaa00";
        statusMessage.style.background = "rgba(255, 150, 0, 0.2)";
    } else if (pressure > 30) {
        statusMessage.innerHTML = "💧 <strong>جيد!</strong> الماء يرتفع، استمر!";
        statusMessage.style.color = "#00ff00";
        statusMessage.style.background = "rgba(0, 255, 100, 0.2)";
    } else if (waterHeight > 0) {
        statusMessage.innerHTML = "🔧 ابدأ الضخ! حرك المكبس لأعلى ولأسفل";
        statusMessage.style.color = "#00aaff";
        statusMessage.style.background = "rgba(0, 150, 255, 0.2)";
    } else {
        statusMessage.innerHTML = "🎯 اضغط على الزر الأحمر لبدء الضخ!";
        statusMessage.style.color = "#00ccff";
        statusMessage.style.background = "rgba(0, 100, 255, 0.2)";
    }
}

// هز الأنبوب
function shakePipe() {
    const pipe = document.querySelector('.pipe-container');
    pipe.style.animation = 'waterShake 0.1s infinite';
    
    setTimeout(() => {
        pipe.style.animation = '';
    }, 1000);
}

// إنشاء رذاذ الماء
function createWaterSpray() {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const drop = document.createElement('div');
            drop.style.position = 'absolute';
            drop.style.width = '10px';
            drop.style.height = '10px';
            drop.style.background = temperature > 50 
                ? 'radial-gradient(circle, #ffaa00, #ff6600)' 
                : 'radial-gradient(circle, #00aaff, #0088ff)';
            drop.style.borderRadius = '50%';
            drop.style.top = '-50px';
            drop.style.left = (80 + Math.random() * 40) + 'px';
            drop.style.boxShadow = '0 0 10px ' + (temperature > 50 ? '#ff5500' : '#0088ff');
            drop.style.zIndex = '6';
            
            document.querySelector('.pipe-section').appendChild(drop);
            
            // حركة الرذاذ
            const xMove = (Math.random() - 0.5) * 100;
            drop.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 0.8 },
                { transform: `translate(${xMove}px, -${100 + Math.random() * 100}px) scale(0.2)`, opacity: 0 }
            ], {
                duration: 1000 + Math.random() * 500,
                easing: 'ease-out'
            });
            
            // إزالة الرذاذ بعد الأنيميشن
            setTimeout(() => {
                if (drop.parentNode) {
                    drop.parentNode.removeChild(drop);
                }
            }, 1500);
        }, i * 100);
    }
}

// تحريك المكبس لأعلى (عند الضغط)
function movePistonUp() {
    if (!gameActive || pistonPosition >= 350) return;
    
    isPumping = true;
    isPistonMovingUp = true;
    
    // تحريك المكبس
    const moveUpInterval = setInterval(() => {
        if (isPistonMovingUp && pistonPosition < 350) {
            pistonPosition += 5;
            piston.style.bottom = pistonPosition + 'px';
            
            // زيادة الضغط قليلاً أثناء الصعود
            if (pistonPosition % 20 === 0) {
                pressure = Math.min(pressure + 0.5, 100);
            }
        } else {
            clearInterval(moveUpInterval);
        }
    }, 30);
    
    // إيقاف عند رفع اليد
    const stopMoving = () => {
        isPistonMovingUp = false;
        clearInterval(moveUpInterval);
        
        // بعد رفع اليد، المكبس يهبط
        movePistonDown();
    };
    
    // إضافة مستمعي الأحداث للتوقف
    const stopEvents = () => {
        pumpButton.removeEventListener('mouseup', stopMoving);
        pumpButton.removeEventListener('mouseleave', stopMoving);
        pumpButton.removeEventListener('touchend', stopMoving);
    };
    
    pumpButton.addEventListener('mouseup', () => { stopMoving(); stopEvents(); });
    pumpButton.addEventListener('mouseleave', () => { stopMoving(); stopEvents(); });
    pumpButton.addEventListener('touchend', (e) => { 
        e.preventDefault(); 
        stopMoving(); 
        stopEvents(); 
    });
}

// تحريك المكبس لأسفل (بعد رفع اليد)
function movePistonDown() {
    if (!gameActive) return;
    
    const moveDownInterval = setInterval(() => {
        if (pistonPosition > 0 && !isPistonMovingUp) {
            pistonPosition -= 8; // أسرع في الهبوط
            
            // عند وصول المكبس للأسفل (دورة كاملة)
            if (pistonPosition <= 0) {
                pistonPosition = 0;
                clearInterval(moveDownInterval);
                completePumpCycle();
            }
            
            piston.style.bottom = pistonPosition + 'px';
        } else {
            clearInterval(moveDownInterval);
        }
    }, 30);
}

// إكمال دورة الضخ الكاملة
function completePumpCycle() {
    if (!gameActive) return;
    
    pumpCount++;
    
    // زيادة مستوى الماء
    if (waterHeight < 400) {
        waterHeight += 10 + (pressure / 20);
        waterHeight = Math.min(waterHeight, 400);
    }
    
    // زيادة الضغط
    pressure += 3 + (waterHeight / 100);
    pressure = Math.min(pressure, 100);
    
    // زيادة الماء الإجمالي
    totalWater += 0.5 + (pressure / 50);
    
    // زيادة معدل التدفق
    flowRate = pressure / 10;
    
    // تحديث وقت آخر ضخة
    const now = Date.now();
    if (lastPumpTime > 0) {
        const timeDiff = now - lastPumpTime;
        flowRate = Math.min(1000 / timeDiff, 10); // لتر/ثانية
    }
    lastPumpTime = now;
    
    // إضافة تأثيرات
    createWaterRipple();
    updateDisplay();
    
    // تشغيل صوت الضخة (إن أمكن)
    playPumpSound();
}

// إنشاء تموج الماء
function createWaterRipple() {
    const ripple = document.createElement('div');
    ripple.className = 'water-wave';
    ripple.style.width = '50px';
    ripple.style.height = '50px';
    ripple.style.top = (490 - waterHeight) + 'px';
    ripple.style.left = '75px';
    ripple.style.borderColor = temperature > 50 ? '#ff5500' : '#00aaff';
    
    document.querySelector('.pipe-container').appendChild(ripple);
    
    // أنيميشن التموج
    ripple.animate([
        { transform: 'scale(0)', opacity: 0.8 },
        { transform: 'scale(1.5)', opacity: 0 }
    ], {
        duration: 800,
        easing: 'ease-out'
    });
    
    // إزالة التموج
    setTimeout(() => {
        if (ripple.parentNode) {
            ripple.parentNode.removeChild(ripple);
        }
    }, 1000);
}

// تشغيل انفجار بركاني
function triggerVolcanoEruption() {
    if (!gameActive) return;
    
    gameActive = false;
    
    // إيقاف أي ضخ مستمر
    isPumping = false;
    isPistonMovingUp = false;
    
    // تفريغ الماء فجأة
    waterHeight = 0;
    
    // تيار ماء قوي
    waterJet.style.height = '300px';
    waterJet.style.opacity = '1';
    waterJet.style.background = 'linear-gradient(to top, #ff0000, #ff5500, #ffaa00)';
    waterJet.style.boxShadow = '0 0 50px #ff5500';
    
    // إنشاء جزيئات الحمم البركانية
    createLavaParticles();
    
    // رسالة النهاية
    setTimeout(() => {
        statusMessage.innerHTML = "🎉 <strong>مبروك!</strong> نجحت في إحداث انفجار بركاني!<br>الوقت: " + 
                                  Math.floor(gameTime/60) + ":" + (gameTime%60).toString().padStart(2, '0');
    }, 2000);
    
    // تعطيل الزر
    pumpButton.style.pointerEvents = 'none';
    pumpButton.style.opacity = '0.5';
}

// إنشاء جزيئات الحمم البركانية
function createLavaParticles() {
    volcanoEffect.innerHTML = '';
    volcanoEffect.style.opacity = '1';
    
    // إنشاء 100 جزيء حمم
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'lava-particle';
            
            // حجم عشوائي
            const size = 10 + Math.random() * 20;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            
            // موقع عشوائي حول الفتحة
            particle.style.left = (100 + Math.random() * 100 - 50) + 'px';
            particle.style.top = (-50 - Math.random() * 50) + 'px';
            
            // لون عشوائي بين الأحمر والبرتقالي
            const hue = 20 + Math.random() * 20;
            particle.style.background = `radial-gradient(circle, hsl(${hue}, 100%, 60%), hsl(${hue}, 100%, 40%))`;
            particle.style.boxShadow = `0 0 ${size/2}px hsl(${hue}, 100%, 50%)`;
            
            volcanoEffect.appendChild(particle);
            
            // حركة الجزيء
            const angle = Math.random() * Math.PI * 2;
            const distance = 100 + Math.random() * 200;
            const duration = 1000 + Math.random() * 1000;
            
            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { 
                    transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * -distance}px) scale(0.2)`, 
                    opacity: 0 
                }
            ], {
                duration: duration,
                easing: 'ease-out'
            });
            
            // إزالة الجزيء
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, duration);
        }, i * 30);
    }
    
    // إخفاء التأثير بعد الانتهاء
    setTimeout(() => {
        volcanoEffect.style.opacity = '0';
    }, 5000);
}

// تشغيل صوت الضخة
function playPumpSound() {
    // محاولة استخدام Web Audio API إذا كان متاحاً
    if (window.AudioContext || window.webkitAudioContext) {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 100 + (pressure * 2);
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start();
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            console.log("لا يمكن تشغيل الصوت:", e);
        }
    }
}

// تحديث المؤقت
function updateTimer() {
    if (!gameActive) return;
    
    gameTime++;
    const minutes = Math.floor(gameTime / 60);
    const seconds = gameTime % 60;
    
    timerElement.textContent = `⏱️ الوقت: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// حلقة اللعبة الرئيسية
function gameLoop() {
    if (!gameActive) return;
    
    // تقليل الضغط تدريجياً إذا لم يكن هناك ضخ
    if (!isPumping && pressure > 0) {
        pressure -= 0.1;
        if (pressure < 0) pressure = 0;
    }
    
    // تحديث العرض
    updateDisplay();
    
    // التحقق من الانفجار البركاني
    if (pressure >= 100 && gameActive) {
        triggerVolcanoEruption();
    }
    
    // طلب الإطار التالي
    requestAnimationFrame(gameLoop);
}

// ============ إعداد الأحداث ============

// حدث الضغط على الزر
pumpButton.addEventListener('mousedown', () => {
    if (!gameActive) return;
    movePistonUp();
});

pumpButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!gameActive) return;
    movePistonUp();
});

// لمنع التمرير على الهواتف
pumpButton.addEventListener('touchmove', (e) => {
    e.preventDefault();
});

// بدء المؤقت
setInterval(updateTimer, 1000);

// بدء اللعبة عند تحميل الصفحة
window.addEventListener('load', () => {
    console.log("🚀 الصفحة محملة - بدء اللعبة!");
    initGame();
    
    // تعليمات صوتية
    if ('speechSynthesis' in window) {
        setTimeout(() => {
            const msg = new SpeechSynthesisUtterance();
            msg.text = "اضغط على الزر الأحمر لتحريك المكبس وضخ الماء حتى ينفجر بركانياً!";
            msg.lang = 'ar-SA';
            msg.rate = 0.9;
            window.speechSynthesis.speak(msg);
        }, 1000);
    }
});

// إضافة تأثير رنين للزر لجذب الانتباه
setInterval(() => {
    if (!isPumping && gameActive) {
        pumpButton.style.boxShadow = pumpButton.style.boxShadow.includes('60px') 
            ? '0 15px 40px rgba(255, 0, 0, 0.6), inset 0 0 50px rgba(255, 100, 100, 0.8)'
            : '0 15px 40px rgba(255, 0, 0, 0.8), inset 0 0 80px rgba(255, 50, 50, 0.9)';
    }
}, 1000);
