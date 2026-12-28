/* ==========================================================================
   金主小窝 · Jinzhu Habitat Main Controller (Pure ES5 for iPad mini 1 / iOS 9)
   ========================================================================== */
(function (window, document) {
    var STATE_KEY = "jinzhu_pet_state_v1";
    var CHAT_LOG_KEY = "jinzhu_pet_chatlog_v1";
    var WEATHER_CACHE_KEY = "jinzhu_pet_weather_v1";

    var WEATHER_LAT = 23.1291;
    var WEATHER_LON = 113.2644;

    /* Sprite Animation Catalog (lazy-preloaded per state to keep RAM < 25MB) */
    var ANIMS = {
        idle: {
            fps: 250,
            frames: [
                "assets/jinzhu/idle-1.png",
                "assets/jinzhu/idle-2.png",
                "assets/jinzhu/idle-3.png",
                "assets/jinzhu/idle-4.png",
                "assets/jinzhu/idle-5.png"
            ]
        },
        look: {
            fps: 230,
            frames: [
                "assets/jinzhu/look-1.png",
                "assets/jinzhu/look-2.png",
                "assets/jinzhu/look-3.png",
                "assets/jinzhu/look-4.png",
                "assets/jinzhu/look-5.png"
            ]
        },
        walk: {
            fps: 105,
            frames: [
                "assets/jinzhu/walk-1.png",
                "assets/jinzhu/walk-2.png",
                "assets/jinzhu/walk-3.png",
                "assets/jinzhu/walk-4.png",
                "assets/jinzhu/walk-5.png",
                "assets/jinzhu/walk-6.png",
                "assets/jinzhu/walk-7.png"
            ]
        },
        happy: {
            fps: 180,
            frames: [
                "assets/jinzhu/happy-1.png",
                "assets/jinzhu/happy-2.png",
                "assets/jinzhu/happy-3.png",
                "assets/jinzhu/happy-4.png"
            ]
        },
        groom: {
            fps: 200,
            frames: [
                "assets/jinzhu/groom-1.png",
                "assets/jinzhu/groom-2.png",
                "assets/jinzhu/groom-3.png",
                "assets/jinzhu/groom-4.png"
            ]
        },
        roll: {
            fps: 150,
            frames: [
                "assets/jinzhu/roll-1.png",
                "assets/jinzhu/roll-2.png",
                "assets/jinzhu/roll-3.png",
                "assets/jinzhu/roll-4.png",
                "assets/jinzhu/roll-5.png",
                "assets/jinzhu/roll-6.png"
            ]
        },
        sleep: {
            fps: 550,
            frames: [
                "assets/jinzhu/sleep-curl-1.png",
                "assets/jinzhu/sleep-curl-2.png",
                "assets/jinzhu/sleep-curl-3.png"
            ]
        },
        eat: {
            fps: 165,
            frames: [
                "assets/jinzhu-desktop/eat-1.png",
                "assets/jinzhu-desktop/eat-2.png",
                "assets/jinzhu-desktop/eat-3.png",
                "assets/jinzhu-desktop/eat-4.png",
                "assets/jinzhu-desktop/eat-5.png"
            ]
        },
        treat: {
            fps: 165,
            frames: [
                "assets/jinzhu/eat-1.png",
                "assets/jinzhu/eat-2.png",
                "assets/jinzhu/eat-3.png",
                "assets/jinzhu/eat-4.png",
                "assets/jinzhu/eat-5.png"
            ]
        },
        drink: {
            fps: 165,
            frames: [
                "assets/jinzhu-desktop/drink-1.png",
                "assets/jinzhu-desktop/drink-2.png",
                "assets/jinzhu-desktop/drink-3.png",
                "assets/jinzhu-desktop/drink-4.png",
                "assets/jinzhu-desktop/drink-5.png"
            ]
        },
        grass: {
            fps: 175,
            frames: [
                "assets/jinzhu/animations/lifestyle-preview/cat-grass/cat/cat-grass-cat-01.png",
                "assets/jinzhu/animations/lifestyle-preview/cat-grass/cat/cat-grass-cat-02.png",
                "assets/jinzhu/animations/lifestyle-preview/cat-grass/cat/cat-grass-cat-03.png",
                "assets/jinzhu/animations/lifestyle-preview/cat-grass/cat/cat-grass-cat-04.png",
                "assets/jinzhu/animations/lifestyle-preview/cat-grass/cat/cat-grass-cat-05.png",
                "assets/jinzhu/animations/lifestyle-preview/cat-grass/cat/cat-grass-cat-06.png"
            ]
        },
        sunbathe: {
            fps: 260,
            frames: [
                "assets/jinzhu/animations/lifestyle-preview/sunbathe/sunbathe-01.png",
                "assets/jinzhu/animations/lifestyle-preview/sunbathe/sunbathe-02.png",
                "assets/jinzhu/animations/lifestyle-preview/sunbathe/sunbathe-03.png",
                "assets/jinzhu/animations/lifestyle-preview/sunbathe/sunbathe-04.png",
                "assets/jinzhu/animations/lifestyle-preview/sunbathe/sunbathe-05.png",
                "assets/jinzhu/animations/lifestyle-preview/sunbathe/sunbathe-06.png"
            ]
        },
        rain: {
            fps: 240,
            frames: [
                "assets/jinzhu/rain-1.png",
                "assets/jinzhu/rain-2.png",
                "assets/jinzhu/rain-3.png",
                "assets/jinzhu/rain-4.png"
            ]
        },
        fan: {
            fps: 155,
            frames: [
                "assets/jinzhu/fan-1.png",
                "assets/jinzhu/fan-2.png",
                "assets/jinzhu/fan-3.png"
            ]
        },
        pounce: {
            fps: 120,
            frames: [
                "assets/jinzhu/animations/new-actions/normalized/paw-tap-01.png",
                "assets/jinzhu/animations/new-actions/normalized/paw-tap-02.png",
                "assets/jinzhu/animations/new-actions/normalized/paw-tap-03.png",
                "assets/jinzhu/animations/new-actions/normalized/paw-tap-04.png"
            ]
        }
    };

    var preloadedGroups = {};
    function preloadAnim(name) {
        if (preloadedGroups[name] || !ANIMS[name]) return;
        preloadedGroups[name] = true;
        var list = ANIMS[name].frames;
        for (var i = 0; i < list.length; i++) {
            var img = new Image();
            img.src = list[i];
        }
    }

    function clamp(val, min, max) {
        if (val < min) return min;
        if (val > max) return max;
        return val;
    }

    function pad2(n) {
        return n < 10 ? "0" + n : "" + n;
    }

    function byId(id) {
        return document.getElementById(id);
    }

    /* Persistent Pet State */
    function defaultState() {
        return {
            fullness: 82,
            hydration: 84,
            cleanliness: 92,
            mood: 80,
            energy: 86,
            foodBowl: 100,
            waterBowl: 100,
            grassStage: 2,
            grassGrowth: 45,
            litterDirty: 0,
            mealsSincePoop: 0,
            bondExp: 12,
            fishCount: 5,
            lampOff: false,
            pomoTodayCount: 0,
            pomoTodayDate: "",
            lastSavedAt: Date.now()
        };
    }

    var state = defaultState();
    var chatHistory = [];
    var weather = {
        temp: NaN,
        humidity: null,
        code: 1,
        isRain: false,
        isDay: true,
        updatedAt: 0
    };

    /* Actor & Physics Runtime */
    var actor = {
        x: 48,
        y: 62,
        targetX: 48,
        targetY: 62,
        faceLeft: false,
        anim: "idle",
        frameIdx: 0,
        lastFrameAt: 0,
        busyUntil: 0,
        afterArrive: null,
        nextRoamAt: Date.now() + 7000
    };

    var ball = {
        x: 63,
        y: 70,
        vx: 0,
        vy: 0,
        chasing: false
    };

    var pomo = {
        active: false,
        selectedMins: 25,
        selectedReward: 3,
        endAt: 0,
        task: "",
        timerId: null
    };

    var bubbleHideTimer = null;
    var strokeState = {
        active: false,
        lastX: 0,
        lastY: 0,
        accum: 0,
        moved: false,
        tapTimes: [],
        lastRewardAt: 0
    };

    var shiftPhase = 0;

    /* ======================================================================
       Storage Load / Save & Offline Time Settlement
       ====================================================================== */
    function loadState() {
        var base = defaultState();
        try {
            var raw = window.localStorage.getItem(STATE_KEY);
            if (raw) {
                var parsed = JSON.parse(raw);
                for (var k in base) {
                    if (base.hasOwnProperty(k) && parsed[k] !== undefined) {
                        base[k] = parsed[k];
                    }
                }
            }
        } catch (e) {}
        state = base;

        var todayStr = todayKey();
        if (state.pomoTodayDate !== todayStr) {
            state.pomoTodayDate = todayStr;
            state.pomoTodayCount = 0;
        }

        try {
            var rawChat = window.localStorage.getItem(CHAT_LOG_KEY);
            if (rawChat) {
                var arr = JSON.parse(rawChat);
                if (arr && arr.length) chatHistory = arr.slice(-40);
            }
        } catch (e2) {}
    }

    function saveState() {
        state.lastSavedAt = Date.now();
        try {
            window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
        } catch (e) {}
    }

    function saveChatLog() {
        try {
            if (chatHistory.length > 40) {
                chatHistory = chatHistory.slice(chatHistory.length - 40);
            }
            window.localStorage.setItem(CHAT_LOG_KEY, JSON.stringify(chatHistory));
        } catch (e) {}
    }

    function todayKey() {
        var d = new Date();
        return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    }

    function settleOfflineProgress() {
        var now = Date.now();
        var elapsedMs = now - (state.lastSavedAt || now);
        if (elapsedMs < 15 * 60 * 1000) return; // Only report >= 15 mins

        var hours = Math.min(24, elapsedMs / (3600 * 1000));
        var reportParts = [];
        var ateFromBowl = false;
        var drankFromBowl = false;

        var hungerDrop = hours * 6.5;
        var waterDrop = hours * 7.5;

        // Smart bowl self-feeding while iPad was sleeping!
        if (state.foodBowl > 10) {
            var eatAmt = Math.min(state.foodBowl, hungerDrop * 0.8);
            state.foodBowl = clamp(Math.round(state.foodBowl - eatAmt), 0, 100);
            hungerDrop = Math.max(2, hungerDrop - eatAmt * 0.85);
            ateFromBowl = true;
        }
        if (state.waterBowl > 10) {
            var drinkAmt = Math.min(state.waterBowl, waterDrop * 0.8);
            state.waterBowl = clamp(Math.round(state.waterBowl - drinkAmt), 0, 100);
            waterDrop = Math.max(2, waterDrop - drinkAmt * 0.85);
            drankFromBowl = true;
        }

        state.fullness = clamp(state.fullness - hungerDrop, 18, 100);
        state.hydration = clamp(state.hydration - waterDrop, 18, 100);
        state.energy = clamp(state.energy + hours * 8, 25, 100);

        if (hours >= 2.5 && state.litterDirty < 2) {
            state.litterDirty = Math.min(2, state.litterDirty + (hours >= 8 ? 2 : 1));
        }
        state.cleanliness = clamp(state.cleanliness - hours * (state.litterDirty > 0 ? 4.5 : 2.0), 22, 100);
        state.mood = clamp(state.mood - hours * 2.4, 28, 100);

        // Cat grass grows naturally over hours
        state.grassGrowth += hours * 22;
        while (state.grassGrowth >= 100 && state.grassStage < 3) {
            state.grassGrowth -= 100;
            state.grassStage += 1;
        }
        if (state.grassStage >= 3) state.grassGrowth = 100;

        var timeDesc = hours >= 1
            ? (Math.round(hours * 10) / 10 + " 个钟头")
            : (Math.round(elapsedMs / 60000) + " 分钟");

        reportParts.push("你离开咗大约 " + timeDesc + "，本金主一直乖乖看住间屋！");
        if (ateFromBowl || drankFromBowl) {
            reportParts.push("期间肚饿口渴，我自己去食盆同水碗偷食咗少少存粮。");
        }
        if (state.foodBowl < 20 || state.waterBowl < 20) {
            reportParts.push("而家碗入面差不多见底喇，记得帮我添粮加水！");
        }
        if (state.litterDirty > 0) {
            reportParts.push("另外……右边个猫砂盆有团新产出，等你拎铲子清理呀。");
        } else {
            reportParts.push("本金主喺藤篮睡饱咗一觉，而家精神奕奕等你摸头！");
        }

        saveState();

        var reportEl = byId("offline-report-text");
        if (reportEl) {
            reportEl.innerHTML = reportParts.join("<br>");
            openModal("modal-offline");
        }
    }

    /* ======================================================================
       Bond Level & HUD Rendering
       ====================================================================== */
    function getBondInfo() {
        var exp = state.bondExp || 0;
        var level = Math.floor(exp / 30) + 1;
        var titles = [
            "见习铲屎官",
            "合格添粮员",
            "顺毛小能手",
            "御用罐头官",
            "金主贴身心腹",
            "首席猫窝管家",
            "终身荣誉猫奴"
        ];
        var tIdx = Math.min(titles.length - 1, Math.floor((level - 1) / 2));
        return { level: level, title: titles[tIdx] };
    }

    function updateStatBar(name, val, chipId) {
        var rounded = Math.round(clamp(val, 0, 100));
        var bar = byId("bar-" + name);
        var txt = byId("val-" + name);
        var chip = byId(chipId);
        if (bar) bar.style.width = rounded + "%";
        if (txt) txt.innerHTML = "" + rounded;
        if (chip) {
            if (rounded < 35) chip.classList.add("stat-low");
            else chip.classList.remove("stat-low");
        }
    }

    function renderHUD() {
        updateStatBar("fullness", state.fullness, "chip-fullness");
        updateStatBar("hydration", state.hydration, "chip-hydration");
        updateStatBar("clean", state.cleanliness, "chip-clean");
        updateStatBar("mood", state.mood, "chip-mood");
        updateStatBar("energy", state.energy, "chip-energy");

        var bond = getBondInfo();
        var bondEl = byId("bond-level-text");
        if (bondEl) bondEl.innerHTML = "Lv." + bond.level + " " + bond.title;

        var fishEl = byId("fish-count");
        if (fishEl) fishEl.innerHTML = "" + state.fishCount;

        var brainBadge = byId("brain-mode-badge");
        var historyTip = byId("history-brain-tip");
        var isAI = window.JinzhuPetBrain && window.JinzhuPetBrain.isRemoteActive();
        if (brainBadge) {
            brainBadge.innerHTML = isAI ? "✨ AI灵魂已连线" : "本喵灵魂";
            if (isAI) brainBadge.classList.add("is-ai");
            else brainBadge.classList.remove("is-ai");
        }
        if (historyTip) {
            historyTip.innerHTML = isAI
                ? "当前使用：真 AI 大模型自由对话（本机密钥驱动，断网自动回退）"
                : "当前使用：内置粤语本喵灵魂（可在右上角 ⚙️ 接入真 AI 大模型）";
        }

        // Props badges
        var tagFood = byId("tag-food");
        var propFood = byId("prop-food");
        if (tagFood) {
            tagFood.innerHTML = state.foodBowl <= 10 ? "食盆: 空碗!" : ("猫粮 " + Math.round(state.foodBowl) + "%");
            if (state.foodBowl <= 15) tagFood.classList.add("warn-tag");
            else tagFood.classList.remove("warn-tag");
        }
        if (propFood) {
            if (state.foodBowl <= 10) propFood.classList.add("bowl-empty");
            else propFood.classList.remove("bowl-empty");
        }

        var tagWater = byId("tag-water");
        var propWater = byId("prop-water");
        if (tagWater) {
            tagWater.innerHTML = state.waterBowl <= 10 ? "水碗: 见底!" : ("清水 " + Math.round(state.waterBowl) + "%");
            if (state.waterBowl <= 15) tagWater.classList.add("warn-tag");
            else tagWater.classList.remove("warn-tag");
        }
        if (propWater) {
            if (state.waterBowl <= 10) propWater.classList.add("bowl-empty");
            else propWater.classList.remove("bowl-empty");
        }

        // Cat grass stage
        var grassImg = byId("grass-img");
        var tagGrass = byId("tag-grass");
        var stg = clamp(state.grassStage || 1, 1, 3);
        if (grassImg) {
            var targetGrassSrc = "assets/jinzhu/animations/lifestyle-preview/cat-grass/grass/cat-grass-0" + stg + ".png";
            if (grassImg.getAttribute("src") !== targetGrassSrc) {
                grassImg.setAttribute("src", targetGrassSrc);
            }
        }
        if (tagGrass) {
            tagGrass.innerHTML = stg >= 3 ? "🌱 猫草: 可采食" : ("猫草: 嫩芽 " + stg + "/3");
        }

        // Litter box
        var c1 = byId("clump-1");
        var c2 = byId("clump-2");
        var tagLitter = byId("tag-litter");
        if (c1) {
            if (state.litterDirty >= 1) c1.classList.remove("hidden");
            else c1.classList.add("hidden");
        }
        if (c2) {
            if (state.litterDirty >= 2) c2.classList.remove("hidden");
            else c2.classList.add("hidden");
        }
        if (tagLitter) {
            if (state.litterDirty > 0) {
                tagLitter.innerHTML = "💩 待铲屎 (" + state.litterDirty + ")";
                tagLitter.classList.add("warn-tag");
            } else {
                tagLitter.innerHTML = "猫砂: 干净";
                tagLitter.classList.remove("warn-tag");
            }
        }

        // Lamp & Sound buttons
        var veil = byId("night-lamp-veil");
        var lampBtn = byId("btn-lamp");
        if (veil) {
            if (state.lampOff) veil.classList.remove("hidden");
            else veil.classList.add("hidden");
        }
        if (lampBtn) {
            lampBtn.innerHTML = state.lampOff ? "☀️ <span>开灯</span>" : "💡 <span>关灯</span>";
        }

        var sndBtn = byId("btn-sound");
        if (sndBtn && window.JinzhuAudio) {
            sndBtn.innerHTML = window.JinzhuAudio.isMuted() ? "🔇" : "🔊";
        }
    }

    /* ======================================================================
       Particles, Speech Bubble & Actor Sprite Control
       ====================================================================== */
    function spawnParticle(symbol, xPct, yPct) {
        var layer = byId("fx-layer");
        if (!layer) return;
        var el = document.createElement("span");
        el.className = "fx-particle";
        el.innerHTML = symbol;
        var jitterX = (Math.random() - 0.5) * 8;
        el.style.left = clamp((xPct !== undefined ? xPct : actor.x) + jitterX, 6, 92) + "%";
        el.style.top = clamp((yPct !== undefined ? yPct : (actor.y - 18)), 8, 86) + "%";
        layer.appendChild(el);
        setTimeout(function () {
            if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 1150);
    }

    function say(text, durationMs) {
        var box = byId("jinzhu-speech");
        var span = byId("jinzhu-speech-text");
        if (!box || !span) return;
        span.innerHTML = escapeHtml(text);
        box.classList.remove("bubble-hidden");
        if (bubbleHideTimer) clearTimeout(bubbleHideTimer);
        bubbleHideTimer = setTimeout(function () {
            box.classList.add("bubble-hidden");
        }, durationMs || 6500);
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function setAnim(name, lockMs) {
        if (!ANIMS[name]) name = "idle";
        preloadAnim(name);
        if (actor.anim !== name) {
            actor.anim = name;
            actor.frameIdx = 0;
            actor.lastFrameAt = 0;
        }
        if (lockMs) {
            actor.busyUntil = Date.now() + lockMs;
        }
    }

    function walkTo(tx, ty, onArrive) {
        actor.targetX = clamp(tx, 12, 88);
        actor.targetY = clamp(ty, 40, 80);
        actor.afterArrive = onArrive || null;
        actor.busyUntil = Date.now() + 8000;
        setAnim("walk", 0);
    }

    function triggerNamedBehavior(actName) {
        if (!actName) return;
        if (actName === "happy") {
            setAnim("happy", 3200);
            spawnParticle("♥");
        } else if (actName === "roll") {
            setAnim("roll", 3400);
            spawnParticle("✨");
        } else if (actName === "groom") {
            setAnim("groom", 3400);
        } else if (actName === "sleep") {
            walkTo(15, 50, function () {
                actor.faceLeft = false;
                setAnim("sleep", 9000);
                spawnParticle("💤");
            });
        } else if (actName === "look") {
            setAnim("look", 3000);
        } else if (actName === "rain") {
            walkTo(48, 52, function () {
                setAnim("rain", 4800);
            });
        } else if (actName === "fan") {
            setAnim("fan", 4800);
        } else if (actName === "sunbathe") {
            walkTo(48, 56, function () {
                setAnim("sunbathe", 5200);
                spawnParticle("☀️");
            });
        } else if (actName === "chase") {
            tossYarnBall();
        } else {
            setAnim("idle", 2000);
        }
    }

    /* ======================================================================
       Care Actions (Feed, Water, Treat, Cat Grass, Clean Litter, Yarn Ball)
       ====================================================================== */
    function getBrainContext() {
        var remSec = pomo.active ? Math.max(0, Math.ceil((pomo.endAt - Date.now()) / 1000)) : 0;
        var pomoTxt = pad2(Math.floor(remSec / 60)) + ":" + pad2(remSec % 60);
        return {
            fullness: state.fullness,
            hydration: state.hydration,
            cleanliness: state.cleanliness,
            mood: state.mood,
            energy: state.energy,
            litterDirty: state.litterDirty,
            fishCount: state.fishCount,
            grassStage: state.grassStage,
            weather: weather,
            pomoActive: pomo.active,
            pomoText: pomoTxt
        };
    }

    function actionRefillFood() {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        state.foodBowl = 100;
        renderHUD();
        walkTo(73, 55, function () {
            actor.faceLeft = false;
            setAnim("eat", 3600);
            window.JinzhuAudio && window.JinzhuAudio.eat();
            var gain = state.fullness >= 92 ? 6 : 22;
            state.fullness = clamp(state.fullness + gain, 0, 100);
            state.foodBowl = clamp(state.foodBowl - 20, 0, 100);
            state.mood = clamp(state.mood + 4, 0, 100);
            state.bondExp += 3;
            state.mealsSincePoop += 1;
            if (state.mealsSincePoop >= 3 && state.litterDirty < 2) {
                state.mealsSincePoop = 0;
                state.litterDirty += 1;
            }
            spawnParticle("🍖");
            say(gain < 10 ? "其实仲好饱，不过看喺你咁诚心份上，食多两粒啦！" : "咔嚓咔嚓……猫粮够脆口！本金主好满意～");
            saveState();
            renderHUD();
        });
    }

    function actionRefillWater() {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        state.waterBowl = 100;
        renderHUD();
        walkTo(62, 53, function () {
            actor.faceLeft = false;
            setAnim("drink", 3400);
            window.JinzhuAudio && window.JinzhuAudio.drink();
            state.hydration = clamp(state.hydration + 24, 0, 100);
            state.waterBowl = clamp(state.waterBowl - 18, 0, 100);
            state.mood = clamp(state.mood + 3, 0, 100);
            state.bondExp += 3;
            spawnParticle("💧");
            say("咕嘟咕嘟……换咗新鲜清水就系甜啲！");
            saveState();
            renderHUD();
        });
    }

    function actionFeedTreat() {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        if (state.fishCount <= 0) {
            window.JinzhuAudio && window.JinzhuAudio.meow("grumpy");
            setAnim("look", 2600);
            say("小鱼干存货 0 条呀！快啲铲屎、顺毛或者开个「🍅 监工」番茄钟赚鱼干啦！");
            return;
        }
        state.fishCount -= 1;
        walkTo(48, 62, function () {
            actor.faceLeft = false;
            setAnim("treat", 4200);
            window.JinzhuAudio && window.JinzhuAudio.eat();
            window.JinzhuAudio && window.JinzhuAudio.meow("happy");
            state.fullness = clamp(state.fullness + 26, 0, 100);
            state.hydration = clamp(state.hydration + 10, 0, 100);
            state.mood = clamp(state.mood + 16, 0, 100);
            state.bondExp += 10;
            state.mealsSincePoop += 1;
            spawnParticle("🐟");
            spawnParticle("♥");
            say("哇！！系高级深海小鱼干罐头！算你最识哄本金主开心！！");
            saveState();
            renderHUD();
        });
    }

    function actionCatGrass() {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        if (state.grassStage < 3) {
            state.grassGrowth += 50;
            if (state.grassGrowth >= 100) {
                state.grassStage = Math.min(3, state.grassStage + 1);
                state.grassGrowth = state.grassStage >= 3 ? 100 : 0;
            }
            window.JinzhuAudio && window.JinzhuAudio.drink();
            spawnParticle("🌱", 25, 38);
            say(state.grassStage >= 3
                ? "淋完水，盆猫草终于长到绿油油喇！再点一次本金主就去叹猫草～"
                : "帮猫草淋咗水，嫩芽又高咗一截！");
            saveState();
            renderHUD();
            return;
        }

        walkTo(21, 52, function () {
            actor.faceLeft = false;
            setAnim("grass", 4200);
            window.JinzhuAudio && window.JinzhuAudio.eat();
            state.grassStage = 1;
            state.grassGrowth = 0;
            state.mood = clamp(state.mood + 12, 0, 100);
            state.cleanliness = clamp(state.cleanliness + 8, 0, 100);
            state.bondExp += 7;
            spawnParticle("🌿");
            say("嚼嚼嚼……新鲜猫草清甜爽口，化毛一流！");
            saveState();
            renderHUD();
        });
    }

    function actionClean() {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        var hadPoop = state.litterDirty > 0;
        state.litterDirty = 0;
        state.cleanliness = 100;
        state.mood = clamp(state.mood + 8, 0, 100);
        state.bondExp += 5;
        if (hadPoop) {
            state.fishCount += 1;
            spawnParticle("🐟", 84, 34);
        }
        window.JinzhuAudio && window.JinzhuAudio.clean();
        setAnim("groom", 3400);
        spawnParticle("✨");
        say(hadPoop
            ? "呼～猫砂盆终于清爽晒！赏你 +1 条小鱼干🐟作铲屎补贴！"
            : "顺便帮本金主梳顺咗一身银白靓毛，舒服晒～");
        saveState();
        renderHUD();
    }

    function tossYarnBall(customVx, customVy) {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        if (state.energy < 18) {
            setAnim("sleep", 3500);
            say("唔跑喇唔跑喇，本金主无电啦……俾我喺藤篮眯阵先💤");
            return;
        }
        ball.vx = customVx !== undefined ? customVx : ((Math.random() > 0.5 ? 1 : -1) * (1.5 + Math.random() * 1.4));
        ball.vy = customVy !== undefined ? customVy : ((Math.random() - 0.5) * 1.6);
        ball.chasing = true;
        window.JinzhuAudio && window.JinzhuAudio.bounce();
        say("系毛线球！！睇本金主飞身扑救——！");
    }

    /* ======================================================================
       Touch Stroking (Purr Petting) & Accelerometer Shake-to-Roll
       ====================================================================== */
    function bindPettingEvents() {
        var el = byId("jinzhu-actor");
        if (!el) return;

        function getPt(e) {
            if (e.touches && e.touches.length) {
                return { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
            if (e.changedTouches && e.changedTouches.length) {
                return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
            }
            return { x: e.clientX || 0, y: e.clientY || 0 };
        }

        function onStart(e) {
            window.JinzhuAudio && window.JinzhuAudio.unlock();
            var pt = getPt(e);
            strokeState.active = true;
            strokeState.lastX = pt.x;
            strokeState.lastY = pt.y;
            strokeState.moved = false;
            if (e.cancelable) e.preventDefault();
        }

        function onMove(e) {
            if (!strokeState.active) return;
            var pt = getPt(e);
            var dx = pt.x - strokeState.lastX;
            var dy = pt.y - strokeState.lastY;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 5) {
                strokeState.moved = true;
                strokeState.lastX = pt.x;
                strokeState.lastY = pt.y;
                strokeState.accum = clamp(strokeState.accum + dist * 0.42, 0, 100);

                var meter = byId("pet-stroke-meter");
                var fill = byId("pet-stroke-fill");
                if (meter) meter.classList.remove("hidden");
                if (fill) fill.style.width = Math.round(strokeState.accum) + "%";

                window.JinzhuAudio && window.JinzhuAudio.purr();
                if (Math.random() < 0.25) {
                    spawnParticle("♥");
                }

                if (strokeState.accum >= 100) {
                    strokeState.accum = 0;
                    if (fill) fill.style.width = "0%";
                    if (meter) meter.classList.add("hidden");
                    setAnim("roll", 3800);
                    window.JinzhuAudio && window.JinzhuAudio.meow("happy");
                    state.mood = clamp(state.mood + 10, 0, 100);
                    state.bondExp += 8;
                    var now = Date.now();
                    if (now - strokeState.lastRewardAt > 90 * 1000) {
                        strokeState.lastRewardAt = now;
                        state.fishCount += 1;
                        spawnParticle("🐟");
                        say("呼噜呼噜……手法一流！本金主爽到翻肚皮，赏你 +1 条小鱼干🐟！");
                    } else {
                        say("呼噜呼噜……就系呢个位，下巴同肚皮都好舒服～");
                    }
                    saveState();
                    renderHUD();
                }
            }
            if (e.cancelable) e.preventDefault();
        }

        function onEnd() {
            if (!strokeState.active) return;
            strokeState.active = false;
            var meter = byId("pet-stroke-meter");
            if (meter && strokeState.accum < 15) {
                meter.classList.add("hidden");
            }

            if (!strokeState.moved) {
                // Quick poke / tap
                var now = Date.now();
                var recent = [];
                for (var i = 0; i < strokeState.tapTimes.length; i++) {
                    if (now - strokeState.tapTimes[i] < 3200) recent.push(strokeState.tapTimes[i]);
                }
                recent.push(now);
                strokeState.tapTimes = recent;

                if (recent.length >= 5) {
                    strokeState.tapTimes = [];
                    window.JinzhuAudio && window.JinzhuAudio.meow("grumpy");
                    setAnim("pounce", 2000);
                    say("喂！猛咁戳我做咩啫，发型乱晒喇！要用手指慢慢滑先系顺毛㗎！");
                } else {
                    window.JinzhuAudio && window.JinzhuAudio.meow("normal");
                    setAnim("happy", 2200);
                    state.mood = clamp(state.mood + 2, 0, 100);
                    spawnParticle("♪");
                    var owner = (window.JinzhuPetBrain && window.JinzhuPetBrain.getConfig().ownerName) || "铲屎官";
                    say("喵～叫本金主有咩事呀，" + owner + "？（按住我身体来回滑可以顺毛撸猫㗎）");
                    renderHUD();
                }
            }
        }

        el.addEventListener("touchstart", onStart, false);
        el.addEventListener("touchmove", onMove, false);
        el.addEventListener("touchend", onEnd, false);
        el.addEventListener("mousedown", onStart, false);
        window.addEventListener("mousemove", onMove, false);
        window.addEventListener("mouseup", onEnd, false);
    }

    function bindDeviceMotion() {
        var lastShakeAt = 0;
        var prevX = null;
        var prevY = null;
        var prevZ = null;

        if (!window.DeviceMotionEvent) return;
        window.addEventListener("devicemotion", function (e) {
            var acc = e.accelerationIncludingGravity;
            if (!acc || acc.x === null || acc.y === null) return;
            if (prevX !== null) {
                var delta = Math.abs(acc.x - prevX) + Math.abs(acc.y - prevY) + Math.abs((acc.z || 0) - (prevZ || 0));
                var now = Date.now();
                if (delta > 16 && now - lastShakeAt > 4500) {
                    lastShakeAt = now;
                    setAnim("roll", 3400);
                    window.JinzhuAudio && window.JinzhuAudio.meow("happy");
                    ball.vx += (Math.random() - 0.5) * 3.2;
                    ball.vy += (Math.random() - 0.5) * 2.4;
                    spawnParticle("✨");
                    say("哇啊啊！成间屋摇紧呀！本金主骨碌骨碌滚过嚟喇～");
                }
            }
            prevX = acc.x;
            prevY = acc.y;
            prevZ = acc.z || 0;
        }, false);
    }

    /* ======================================================================
       Main Animation, Autonomous Roaming & Ball Physics Loop
       ====================================================================== */
    function tickLoop() {
        var now = Date.now();

        // 1. Sprite frame stepping
        var spec = ANIMS[actor.anim] || ANIMS.idle;
        if (!actor.lastFrameAt || now - actor.lastFrameAt >= spec.fps) {
            actor.lastFrameAt = now;
            actor.frameIdx = (actor.frameIdx + 1) % spec.frames.length;
            var spriteEl = byId("jinzhu-sprite");
            var nextSrc = spec.frames[actor.frameIdx];
            if (spriteEl && spriteEl.getAttribute("src") !== nextSrc) {
                spriteEl.setAttribute("src", nextSrc);
            }
        }

        // 2. Yarn ball physics
        if (Math.abs(ball.vx) > 0.03 || Math.abs(ball.vy) > 0.03) {
            ball.x += ball.vx;
            ball.y += ball.vy;
            ball.vx *= 0.965;
            ball.vy *= 0.965;

            if (ball.x < 10) { ball.x = 10; ball.vx = Math.abs(ball.vx) * 0.82; }
            if (ball.x > 90) { ball.x = 90; ball.vx = -Math.abs(ball.vx) * 0.82; }
            if (ball.y < 38) { ball.y = 38; ball.vy = Math.abs(ball.vy) * 0.82; }
            if (ball.y > 84) { ball.y = 84; ball.vy = -Math.abs(ball.vy) * 0.82; }

            if (ball.chasing) {
                actor.targetX = clamp(ball.x, 12, 88);
                actor.targetY = clamp(ball.y, 40, 80);
                if (actor.anim !== "walk") setAnim("walk", 0);
            }
        } else {
            ball.vx = 0;
            ball.vy = 0;
        }

        var ballEl = byId("yarn-ball");
        if (ballEl) {
            ballEl.style.left = ball.x.toFixed(2) + "%";
            ballEl.style.top = ball.y.toFixed(2) + "%";
        }

        // 3. Actor walking movement
        var dx = actor.targetX - actor.x;
        var dy = actor.targetY - actor.y;
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 0.7) {
            var speed = ball.chasing ? 0.85 : 0.48;
            actor.x += (dx / dist) * Math.min(speed, dist);
            actor.y += (dy / dist) * Math.min(speed * 0.75, dist);
            if (Math.abs(dx) > 0.25) {
                actor.faceLeft = dx < 0;
            }
            if (actor.anim !== "walk") setAnim("walk", 0);
        } else {
            actor.x = actor.targetX;
            actor.y = actor.targetY;

            if (ball.chasing) {
                ball.chasing = false;
                ball.vx = (actor.faceLeft ? -1 : 1) * (0.9 + Math.random() * 0.8);
                ball.vy = (Math.random() - 0.5) * 0.9;
                setAnim("pounce", 2000);
                window.JinzhuAudio && window.JinzhuAudio.meow("happy");
                state.mood = clamp(state.mood + 7, 0, 100);
                state.energy = clamp(state.energy - 4, 0, 100);
                state.bondExp += 5;
                spawnParticle("🧶");
                say("啪！捉到粒毛线球喇！本金主身手仲系咁敏捷～");
                saveState();
                renderHUD();
            } else if (actor.afterArrive) {
                var cb = actor.afterArrive;
                actor.afterArrive = null;
                cb();
            } else if (actor.anim === "walk") {
                setAnim("idle", 1800);
            }
        }

        var actorEl = byId("jinzhu-actor");
        var flipEl = byId("jinzhu-flip");
        var speechEl = byId("jinzhu-speech");
        if (actorEl) {
            actorEl.style.left = actor.x.toFixed(2) + "%";
            actorEl.style.top = actor.y.toFixed(2) + "%";
        }
        if (flipEl) {
            if (actor.faceLeft) flipEl.classList.add("face-left");
            else flipEl.classList.remove("face-left");
        }
        if (speechEl) {
            if (actor.x < 22) {
                speechEl.classList.add("edge-left");
                speechEl.classList.remove("edge-right");
            } else if (actor.x > 78) {
                speechEl.classList.add("edge-right");
                speechEl.classList.remove("edge-left");
            } else {
                speechEl.classList.remove("edge-left");
                speechEl.classList.remove("edge-right");
            }
        }

        // 4. Autonomous Cat Life AI when idle
        if (now > actor.busyUntil && dist <= 0.7 && !ball.chasing && now >= actor.nextRoamAt) {
            actor.nextRoamAt = now + 9000 + Math.floor(Math.random() * 8000);
            runAutonomousDecision();
        }
    }

    function runAutonomousDecision() {
        // Lamp off or exhausted -> curl up in rattan basket
        if (state.lampOff || state.energy < 24) {
            walkTo(15, 50, function () {
                actor.faceLeft = false;
                setAnim("sleep", 12000);
                spawnParticle("💤");
            });
            return;
        }

        // Pomodoro active -> sit attentively in center supervising!
        if (pomo.active) {
            walkTo(48, 58, function () {
                setAnim(Math.random() < 0.7 ? "idle" : "look", 6000);
            });
            return;
        }

        // Hungry & food bowl has kibble -> self-snack!
        if (state.fullness < 55 && state.foodBowl >= 15) {
            walkTo(73, 55, function () {
                actor.faceLeft = false;
                setAnim("eat", 3200);
                state.fullness = clamp(state.fullness + 14, 0, 100);
                state.foodBowl = clamp(state.foodBowl - 15, 0, 100);
                renderHUD();
            });
            return;
        }

        // Thirsty & water bowl has water -> self-drink!
        if (state.hydration < 55 && state.waterBowl >= 15) {
            walkTo(62, 53, function () {
                actor.faceLeft = false;
                setAnim("drink", 3000);
                state.hydration = clamp(state.hydration + 15, 0, 100);
                state.waterBowl = clamp(state.waterBowl - 14, 0, 100);
                renderHUD();
            });
            return;
        }

        // Weather contextual idle poses
        var roll = Math.random();
        if (weather.isRain && roll < 0.35) {
            walkTo(48, 52, function () {
                setAnim("rain", 5500);
            });
            return;
        }
        if (isFinite(weather.temp) && weather.temp >= 31 && roll < 0.35) {
            walkTo(52, 60, function () {
                setAnim("fan", 5500);
            });
            return;
        }
        if (!weather.isRain && weather.isDay && roll < 0.32) {
            walkTo(48, 56, function () {
                setAnim("sunbathe", 6000);
            });
            return;
        }

        // Otherwise wander to a cozy spot in the room
        var spots = [
            { x: 34, y: 60, anim: "groom" },
            { x: 52, y: 62, anim: "idle" },
            { x: 42, y: 54, anim: "look" },
            { x: 18, y: 52, anim: "idle" },
            { x: 60, y: 65, anim: "roll" }
        ];
        var pickSpot = spots[Math.floor(Math.random() * spots.length)];
        walkTo(pickSpot.x, pickSpot.y, function () {
            setAnim(pickSpot.anim, 4000);
        });
    }

    /* ======================================================================
       Real-Time Stat Decay, Clock, Weather & Pomodoro Supervisor
       ====================================================================== */
    function minuteLifecycleTick() {
        // Gentle real-time decay (every 60s)
        var sleeping = state.lampOff || actor.anim === "sleep";
        state.fullness = clamp(state.fullness - (sleeping ? 0.08 : 0.16), 10, 100);
        state.hydration = clamp(state.hydration - (sleeping ? 0.09 : 0.19), 10, 100);
        state.cleanliness = clamp(state.cleanliness - (state.litterDirty > 0 ? 0.18 : 0.06), 15, 100);
        if (sleeping) {
            state.energy = clamp(state.energy + 0.65, 0, 100);
        } else {
            state.energy = clamp(state.energy - 0.08, 12, 100);
        }

        if (state.fullness < 30 || state.hydration < 30 || state.litterDirty > 0) {
            state.mood = clamp(state.mood - 0.2, 15, 100);
        }

        // Grow cat grass gradually
        if (state.grassStage < 3) {
            state.grassGrowth += 2.2;
            if (state.grassGrowth >= 100) {
                state.grassStage += 1;
                state.grassGrowth = state.grassStage >= 3 ? 100 : 0;
            }
        }

        // Subtle pixel shift in lamp-off mode to protect iPad mini 1 IPS panel
        if (state.lampOff) {
            shiftPhase = (shiftPhase + 1) % 4;
            var offsets = ["translate(0px,0px)", "translate(2px,1px)", "translate(0px,2px)", "translate(-2px,1px)"];
            var appEl = byId("habitat-app");
            if (appEl) {
                appEl.style.webkitTransform = offsets[shiftPhase];
                appEl.style.transform = offsets[shiftPhase];
            }
        }

        saveState();
        renderHUD();
    }

    function updateWallClockAndTheme() {
        var now = new Date();
        var h = now.getHours();
        var m = now.getMinutes();
        var weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

        var timeEl = byId("wall-clock-time");
        var dateEl = byId("wall-clock-date");
        if (timeEl) timeEl.innerHTML = pad2(h) + ":" + pad2(m);
        if (dateEl) dateEl.innerHTML = (now.getMonth() + 1) + "月" + now.getDate() + "日 " + weekdays[now.getDay()];

        var theme = "theme-day";
        if (h >= 5 && h < 8) theme = "theme-sunrise";
        else if (h >= 8 && h < 17) theme = "theme-day";
        else if (h >= 17 && h < 19) theme = "theme-sunset";
        else theme = "theme-night";

        var cls = theme + (weather.isRain ? " is-raining" : "");
        if (document.body.className !== cls) {
            document.body.className = cls;
        }
    }

    function fetchGuangzhouWeather() {
        try {
            var cachedRaw = window.localStorage.getItem(WEATHER_CACHE_KEY);
            if (cachedRaw) {
                var cached = JSON.parse(cachedRaw);
                if (cached && Date.now() - cached.updatedAt < 20 * 60 * 1000) {
                    applyWeather(cached);
                    return;
                }
            }
        } catch (e) {}

        var url = "https://api.open-meteo.com/v1/forecast?latitude=" + WEATHER_LAT +
            "&longitude=" + WEATHER_LON +
            "&current=temperature_2m,relative_humidity_2m,weather_code,precipitation,rain,is_day&timezone=Asia%2FShanghai";

        var xhr = new XMLHttpRequest();
        try {
            xhr.open("GET", url, true);
            xhr.timeout = 10000;
        } catch (e2) {
            return;
        }
        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    var cur = data && data.current;
                    if (cur) {
                        var code = Number(cur.weather_code || 0);
                        var isRain = Number(cur.rain || 0) > 0 || Number(cur.precipitation || 0) > 0 || (code >= 51 && code <= 99);
                        var w = {
                            temp: Number(cur.temperature_2m),
                            humidity: Number(cur.relative_humidity_2m),
                            code: code,
                            isRain: isRain,
                            isDay: cur.is_day === 1,
                            updatedAt: Date.now()
                        };
                        try {
                            window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(w));
                        } catch (e3) {}
                        applyWeather(w);
                    }
                } catch (e4) {}
            }
        };
        try { xhr.send(); } catch (e5) {}
    }

    function applyWeather(w) {
        weather = w;
        var tag = byId("window-weather-tag");
        if (tag && isFinite(w.temp)) {
            var ico = w.isRain ? "🌧️" : (!w.isDay ? "🌙" : (w.code <= 1 ? "☀️" : "⛅"));
            tag.innerHTML = ico + " 广州 " + Math.round(w.temp) + "°C";
        }
        updateWallClockAndTheme();
    }

    /* Pomodoro Supervisor */
    function updatePomodoroTick() {
        if (!pomo.active) return;
        var remMs = pomo.endAt - Date.now();
        if (remMs <= 0) {
            completePomodoro();
            return;
        }
        var totalSec = Math.ceil(remMs / 1000);
        var txt = pad2(Math.floor(totalSec / 60)) + ":" + pad2(totalSec % 60);
        var big = byId("pomo-big-timer");
        var stripLbl = byId("wall-pomo-label");
        if (big) big.innerHTML = txt;
        if (stripLbl) {
            stripLbl.innerHTML = (pomo.task ? (escapeHtml(pomo.task) + " ") : "监工 ") + txt;
        }
    }

    function startPomodoro() {
        window.JinzhuAudio && window.JinzhuAudio.unlock();
        var taskInput = byId("pomo-task-input");
        pomo.task = taskInput ? taskInput.value.replace(/^\s+|\s+$/g, "") : "";
        pomo.active = true;
        pomo.endAt = Date.now() + pomo.selectedMins * 60 * 1000;

        byId("pomo-live-box").classList.remove("hidden");
        byId("btn-pomo-stop").classList.remove("hidden");
        byId("btn-pomo-start").classList.add("hidden");
        byId("wall-pomo-strip").classList.remove("hidden");
        byId("btn-pomo").classList.add("active-pomo");

        updatePomodoroTick();
        if (pomo.timerId) clearInterval(pomo.timerId);
        pomo.timerId = setInterval(updatePomodoroTick, 1000);

        closeModal("modal-pomo");
        walkTo(48, 58, function () {
            setAnim("look", 4000);
        });
        say("🍅 监工开始！" + (pomo.task ? ("专心搞掂「" + pomo.task + "」，") : "") +
            "坚持 " + pomo.selectedMins + " 分钟本金主赏你 +" + pomo.selectedReward + " 条小鱼干！");
    }

    function stopPomodoro(silent) {
        pomo.active = false;
        if (pomo.timerId) {
            clearInterval(pomo.timerId);
            pomo.timerId = null;
        }
        byId("pomo-live-box").classList.add("hidden");
        byId("btn-pomo-stop").classList.add("hidden");
        byId("btn-pomo-start").classList.remove("hidden");
        byId("wall-pomo-strip").classList.add("hidden");
        byId("btn-pomo").classList.remove("active-pomo");
        if (!silent) {
            say("半途休息下都得嘅，调整好状态再叫本金主监工啦！");
        }
    }

    function completePomodoro() {
        var reward = pomo.selectedReward || 2;
        stopPomodoro(true);
        state.fishCount += reward;
        state.pomoTodayCount += 1;
        state.pomoTodayDate = todayKey();
        state.mood = clamp(state.mood + 10, 0, 100);
        state.bondExp += 12;
        saveState();
        renderHUD();

        var cntEl = byId("pomo-today-count");
        if (cntEl) cntEl.innerHTML = "" + state.pomoTodayCount;

        window.JinzhuAudio && window.JinzhuAudio.chime();
        setAnim("happy", 5000);
        spawnParticle("🐟");
        spawnParticle("✨");
        say("叮咚！！专注圆满完成！本金主宣布奖励到账：+" + reward + " 条小鱼干🐟，快啲起身饮啖水伸个懒腰啦！");
    }

    /* ======================================================================
       Direct Chat & Modals
       ====================================================================== */
    function appendChatEntry(who, text, via) {
        var now = new Date();
        var item = {
            who: who,
            text: text,
            via: via || "",
            time: pad2(now.getHours()) + ":" + pad2(now.getMinutes())
        };
        chatHistory.push(item);
        saveChatLog();
        renderChatHistory();
    }

    function renderChatHistory() {
        var box = byId("chat-log-list");
        if (!box) return;
        if (!chatHistory.length) {
            box.innerHTML = '<p class="modal-desc">仲未有聊天记录～喺底部输入任何话同金主倾偈啦！</p>';
            return;
        }
        var cfg = window.JinzhuPetBrain ? window.JinzhuPetBrain.getConfig() : { ownerName: "铲屎官" };
        var html = "";
        for (var i = 0; i < chatHistory.length; i++) {
            var row = chatHistory[i];
            var isUser = row.who === "user";
            var tag = isUser ? escapeHtml(cfg.ownerName || "铲屎官") : ("金主" + (row.via === "ai" ? " · ✨AI" : ""));
            html += '<div class="log-item ' + (isUser ? 'log-user' : 'log-cat') + '">' +
                '<div class="log-bubble">' + escapeHtml(row.text) + '</div>' +
                '<div class="log-meta">' + tag + ' ' + escapeHtml(row.time || "") + '</div>' +
                '</div>';
        }
        box.innerHTML = html;
        box.scrollTop = box.scrollHeight;
    }

    function sendChatMessage(rawText) {
        var text = String(rawText || "").replace(/^\s+|\s+$/g, "");
        if (!text || !window.JinzhuPetBrain) return;

        window.JinzhuAudio && window.JinzhuAudio.unlock();
        appendChatEntry("user", text, "");
        say("（竖起耳仔认真听紧…）", 15000);
        setAnim("look", 2500);

        var sendBtn = byId("chat-send-btn");
        if (sendBtn) sendBtn.disabled = true;

        var historyCopy = chatHistory.slice(0, Math.max(0, chatHistory.length - 1));
        window.JinzhuPetBrain.reply(text, historyCopy, getBrainContext(), function (res) {
            if (sendBtn) sendBtn.disabled = false;
            state.mood = clamp(state.mood + 3, 0, 100);
            state.bondExp += 2;
            saveState();
            renderHUD();

            window.JinzhuAudio && window.JinzhuAudio.meow("happy");
            say(res.text, 8500);
            appendChatEntry("cat", res.text, res.via);
            if (res.action) {
                triggerNamedBehavior(res.action);
            } else {
                setAnim("happy", 2600);
            }
        });
    }

    function openModal(id) {
        var m = byId(id);
        if (m) m.classList.remove("hidden");
    }

    function closeModal(id) {
        var m = byId(id);
        if (m) m.classList.add("hidden");
    }

    function populateSettingsModal() {
        if (!window.JinzhuPetBrain) return;
        var cfg = window.JinzhuPetBrain.getConfig();
        byId("set-owner-name").value = cfg.ownerName || "铲屎官";
        byId("set-ai-enabled").checked = !!cfg.aiEnabled;
        byId("set-ai-url").value = cfg.aiUrl || "";
        byId("set-ai-model").value = cfg.aiModel || "";
        byId("set-ai-key").value = cfg.aiKey || "";
    }

    function collectSettingsForm() {
        return {
            ownerName: byId("set-owner-name").value.replace(/^\s+|\s+$/g, "") || "铲屎官",
            aiEnabled: !!byId("set-ai-enabled").checked,
            aiUrl: byId("set-ai-url").value.replace(/^\s+|\s+$/g, ""),
            aiModel: byId("set-ai-model").value.replace(/^\s+|\s+$/g, ""),
            aiKey: byId("set-ai-key").value.replace(/^\s+|\s+$/g, "")
        };
    }

    /* ======================================================================
       Event Wiring & Bootstrap
       ====================================================================== */
    function bindUI() {
        // Care action buttons & room props
        byId("act-feed").addEventListener("click", actionRefillFood, false);
        byId("prop-food").addEventListener("click", actionRefillFood, false);

        byId("act-water").addEventListener("click", actionRefillWater, false);
        byId("prop-water").addEventListener("click", actionRefillWater, false);

        byId("act-treat").addEventListener("click", actionFeedTreat, false);

        byId("act-grass").addEventListener("click", actionCatGrass, false);
        byId("prop-grass").addEventListener("click", actionCatGrass, false);

        byId("act-clean").addEventListener("click", actionClean, false);
        byId("prop-litter").addEventListener("click", actionClean, false);

        byId("act-ball").addEventListener("click", function () { tossYarnBall(); }, false);
        byId("yarn-ball").addEventListener("click", function () { tossYarnBall(); }, false);

        byId("prop-basket").addEventListener("click", function () {
            window.JinzhuAudio && window.JinzhuAudio.unlock();
            walkTo(15, 50, function () {
                actor.faceLeft = false;
                setAnim("sleep", 8000);
                state.energy = clamp(state.energy + 8, 0, 100);
                spawnParticle("💤");
                say("呢个双层藤篮软绵绵，最啱本金主窝喺入面打个盹～");
                saveState();
                renderHUD();
            });
        }, false);

        byId("room-window").addEventListener("click", function () {
            fetchGuangzhouWeather();
            if (weather.isRain) {
                triggerNamedBehavior("rain");
                say("窗外广州落紧雨呀，记得收衫同带遮！");
            } else {
                setAnim("look", 2600);
                var t = isFinite(weather.temp) ? (Math.round(weather.temp) + "°C") : "同步紧";
                say("本金主望紧窗外风景，广州而家气温 " + t + "～");
            }
        }, false);

        byId("wall-frame").addEventListener("click", function () {
            setAnim("happy", 2600);
            say("墙上面写得清清楚楚：我唔系宠物，我系金主！");
        }, false);

        // Top HUD tools
        byId("act-history").addEventListener("click", function () {
            renderChatHistory();
            openModal("modal-history");
        }, false);

        byId("hud-profile-btn").addEventListener("click", function () {
            var bond = getBondInfo();
            say("亲密等级 Lv." + bond.level + "（" + bond.title + "），小鱼干库存 " + state.fishCount + " 条！继续努力侍奉本金主啦～");
        }, false);

        byId("btn-lamp").addEventListener("click", function () {
            state.lampOff = !state.lampOff;
            if (!state.lampOff) {
                var appEl = byId("habitat-app");
                if (appEl) {
                    appEl.style.webkitTransform = "translate(0px,0px)";
                    appEl.style.transform = "translate(0px,0px)";
                }
                setAnim("idle", 2000);
                say("开灯喇！本金主充满电又可以陪你玩咯～");
            } else {
                walkTo(15, 50, function () {
                    actor.faceLeft = false;
                    setAnim("sleep", 15000);
                });
                say("夜灯伴睡模式已开启，屏幕会自动微移保护老 iPad，晚安喵💤");
            }
            saveState();
            renderHUD();
        }, false);

        byId("btn-sound").addEventListener("click", function () {
            if (window.JinzhuAudio) window.JinzhuAudio.toggleMute();
            renderHUD();
        }, false);

        byId("btn-pomo").addEventListener("click", function () {
            byId("pomo-today-count").innerHTML = "" + (state.pomoTodayCount || 0);
            openModal("modal-pomo");
        }, false);

        byId("btn-settings").addEventListener("click", function () {
            populateSettingsModal();
            openModal("modal-settings");
        }, false);

        // Pomodoro modal buttons
        var presets = document.querySelectorAll(".preset-btn");
        for (var i = 0; i < presets.length; i++) {
            (function (btn) {
                btn.addEventListener("click", function () {
                    for (var j = 0; j < presets.length; j++) {
                        presets[j].classList.remove("active");
                    }
                    btn.classList.add("active");
                    pomo.selectedMins = Number(btn.getAttribute("data-mins") || 25);
                    pomo.selectedReward = Number(btn.getAttribute("data-reward") || 3);
                }, false);
            })(presets[i]);
        }

        byId("btn-pomo-start").addEventListener("click", startPomodoro, false);
        byId("btn-pomo-stop").addEventListener("click", function () {
            stopPomodoro(false);
            closeModal("modal-pomo");
        }, false);

        // Quick talk chips & chat form
        var chips = byId("quick-chips").querySelectorAll(".chip-btn");
        for (var c = 0; c < chips.length; c++) {
            (function (chip) {
                chip.addEventListener("click", function () {
                    var msg = chip.getAttribute("data-say");
                    if (msg) sendChatMessage(msg);
                }, false);
            })(chips[c]);
        }

        byId("chat-form").addEventListener("submit", function (e) {
            if (e && e.preventDefault) e.preventDefault();
            var inp = byId("chat-input");
            if (!inp) return;
            var val = inp.value;
            if (!val.replace(/^\s+|\s+$/g, "")) return;
            inp.value = "";
            inp.blur();
            sendChatMessage(val);
        }, false);

        byId("btn-clear-chat").addEventListener("click", function () {
            chatHistory = [];
            saveChatLog();
            renderChatHistory();
        }, false);

        // Settings provider preset chips
        var pChips = byId("provider-chips").querySelectorAll(".chip-btn");
        for (var p = 0; p < pChips.length; p++) {
            (function (pBtn) {
                pBtn.addEventListener("click", function () {
                    byId("set-ai-url").value = pBtn.getAttribute("data-url") || "";
                    byId("set-ai-model").value = pBtn.getAttribute("data-model") || "";
                    byId("set-ai-enabled").checked = true;
                }, false);
            })(pChips[p]);
        }

        byId("btn-save-settings").addEventListener("click", function () {
            var cfg = collectSettingsForm();
            window.JinzhuPetBrain.saveConfig(cfg);
            renderHUD();
            closeModal("modal-settings");
            say("设置存好晒啦，" + escapeHtml(cfg.ownerName) + "！" + (cfg.aiEnabled && cfg.aiKey ? "AI 大脑已就绪～" : "本喵灵魂随时陪你倾偈！"));
        }, false);

        byId("btn-test-ai").addEventListener("click", function () {
            var cfg = collectSettingsForm();
            window.JinzhuPetBrain.saveConfig(cfg);
            renderHUD();
            if (!cfg.aiEnabled || !cfg.aiKey || !cfg.aiUrl) {
                alert("请先勾选「启用真 AI 大模型」，并填入接口地址与 API Key（若想免配置离线聊天，直接点保存即可）！");
                return;
            }
            var btn = byId("btn-test-ai");
            btn.innerHTML = "连接中...";
            btn.disabled = true;
            window.JinzhuPetBrain.reply("用一句话向铲屎官报到！", [], getBrainContext(), function (res) {
                btn.innerHTML = "测试 AI 连接";
                btn.disabled = false;
                if (res.via === "ai") {
                    alert("✨ 连接成功！金主回复：\n\n" + res.text);
                } else {
                    alert("未能连上远端接口（原因: " + (res.fallbackReason || "未知") + "），已自动回退到内置本喵灵魂：\n\n" + res.text);
                }
            });
        }, false);

        // Modal close buttons & backdrop click
        var closers = document.querySelectorAll("[data-close]");
        for (var k = 0; k < closers.length; k++) {
            (function (el) {
                el.addEventListener("click", function () {
                    closeModal(el.getAttribute("data-close"));
                }, false);
            })(closers[k]);
        }

        window.addEventListener("pagehide", saveState, false);
        window.addEventListener("resize", layoutStage, false);
        window.addEventListener("orientationchange", function () {
            layoutStage();
            setTimeout(layoutStage, 250);
            setTimeout(layoutStage, 600);
        }, false);
        document.addEventListener("visibilitychange", function () {
            if (document.hidden) saveState();
            else {
                layoutStage();
                updateWallClockAndTheme();
                renderHUD();
            }
        }, false);
    }

    function layoutStage() {
        var topHud = byId("top-hud");
        var bottomDock = byId("bottom-dock");
        var stage = byId("room-stage");
        var wall = byId("room-wall");
        var floor = byId("room-floor");
        if (!stage || !wall || !floor) return;

        var vh = window.innerHeight || (document.documentElement ? document.documentElement.clientHeight : 768) || 768;
        var topH = topHud ? topHud.offsetHeight : 70;
        var botH = bottomDock ? bottomDock.offsetHeight : 112;
        var stageH = vh - topH - botH;
        if (stageH < 220) stageH = 220;

        stage.style.top = topH + "px";
        stage.style.bottom = botH + "px";
        stage.style.height = stageH + "px";

        var wallH = Math.round(stageH * 0.46);
        var floorH = stageH - wallH;
        wall.style.top = "0px";
        wall.style.height = wallH + "px";
        floor.style.top = wallH + "px";
        floor.style.height = floorH + "px";
    }

    function init() {
        preloadAnim("idle");
        preloadAnim("walk");
        loadState();
        bindUI();
        bindPettingEvents();
        bindDeviceMotion();
        updateWallClockAndTheme();
        renderHUD();
        layoutStage();
        setTimeout(layoutStage, 120);
        setTimeout(layoutStage, 450);
        settleOfflineProgress();
        fetchGuangzhouWeather();

        // Core loops
        setInterval(tickLoop, 50);
        setInterval(updateWallClockAndTheme, 20000);
        setInterval(minuteLifecycleTick, 60000);
        setInterval(fetchGuangzhouWeather, 25 * 60 * 1000);

        // Proactive Jinzhu chatter every ~75 seconds
        setInterval(function () {
            if (!window.JinzhuPetBrain) return;
            var line = window.JinzhuPetBrain.proactiveLine(getBrainContext());
            if (line) say(line, 6500);
        }, 75000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, false);
    } else {
        init();
    }
})(window, document);
