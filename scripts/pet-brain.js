/* ==========================================================================
   Jinzhu Dual-Mode Communication Brain (Pure ES5 for iOS 9 Safari)
   Mode 1: Rich offline Cantonese/Mandarin tsundere persona with full live state awareness.
   Mode 2: Optional BYOK OpenAI-compatible LLM via XMLHttpRequest with [ACT:...] control.
   ========================================================================== */
(function (window) {
    var SETTINGS_KEY = "jinzhu_pet_brain_cfg_v1";
    var lastPickedMap = {};

    function loadConfig() {
        var defaults = {
            ownerName: "铲屎官",
            aiEnabled: false,
            aiUrl: "https://api.deepseek.com/v1/chat/completions",
            aiModel: "deepseek-chat",
            aiKey: ""
        };
        try {
            var raw = window.localStorage.getItem(SETTINGS_KEY);
            if (!raw) return defaults;
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                defaults.ownerName = parsed.ownerName || "铲屎官";
                defaults.aiEnabled = !!parsed.aiEnabled;
                defaults.aiUrl = parsed.aiUrl || defaults.aiUrl;
                defaults.aiModel = parsed.aiModel || defaults.aiModel;
                defaults.aiKey = parsed.aiKey || "";
            }
        } catch (e) {}
        return defaults;
    }

    function saveConfig(cfg) {
        try {
            window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg));
        } catch (e) {}
    }

    function pick(bucketName, list) {
        if (!list || !list.length) return "";
        if (list.length === 1) return list[0];
        var lastIdx = lastPickedMap[bucketName];
        var idx = Math.floor(Math.random() * list.length);
        if (idx === lastIdx) {
            idx = (idx + 1) % list.length;
        }
        lastPickedMap[bucketName] = idx;
        return list[idx];
    }

    function hasAny(text, words) {
        for (var i = 0; i < words.length; i++) {
            if (text.indexOf(words[i]) !== -1) return true;
        }
        return false;
    }

    function parseActionTag(rawText) {
        var act = null;
        var cleaned = String(rawText || "");
        var match = cleaned.match(/\[ACT:([a-zA-Z_-]+)\]/i);
        if (match && match[1]) {
            act = match[1].toLowerCase();
            cleaned = cleaned.replace(/\[ACT:[a-zA-Z_-]+\]/gi, "");
        }
        cleaned = cleaned.replace(/^\s+|\s+$/g, "");
        return {
            text: cleaned || "喵？（歪头望住你）",
            action: act
        };
    }

    /* Offline Layer 1: Built-in Jinzhu Soul Engine */
    function localSoulReply(input, ctx, cfg) {
        var text = String(input || "").replace(/^\s+|\s+$/g, "");
        var lower = text.toLowerCase();
        var owner = cfg.ownerName || "铲屎官";
        var hour = (new Date()).getHours();

        // 1. Nickname learning ("叫我阿K" / "我叫小明")
        var nameMatch = text.match(/(?:以后叫我|你可以叫我|叫我|我系|我是|我叫)([^\s，。！？,.!?]{1,10})/);
        if (nameMatch && nameMatch[1] && nameMatch[1].indexOf("金主") === -1) {
            var newName = nameMatch[1];
            cfg.ownerName = newName;
            saveConfig(cfg);
            return {
                text: "好啦好啦，本金主记低咗啦！以后就叫你「" + newName + "」啦，快啲上贡小鱼干庆祝下～",
                action: "happy",
                learnedName: newName
            };
        }

        // 2. Identity & pride
        if (hasAny(lower, ["你是谁", "你系边个", "叫咩名", "什么名字", "宠物", "几岁", "品种"])) {
            return {
                text: pick("identity", [
                    "听好喇，" + owner + "：我唔系宠物，我系金主！呢部旧 iPad 同成张书枱都归我管。",
                    "本金主系尊贵嘅银白胖猫，住喺呢间小窝度监督你每日有冇偷懒！",
                    "叫金主大人就得啦～乖乖孝敬猫粮同猫草，本金主自然会罩住你。"
                ]),
                action: "happy"
            };
        }

        // 3. Tired / stressed / comfort
        if (hasAny(lower, ["累", "辛苦", "加班", "烦", "难过", "不开心", "唔开心", "委屈", "压力", "失眠", "叹气", "emo", "不想上班", "唔想返工"])) {
            return {
                text: pick("comfort", [
                    "啧，边个敢令我嘅" + owner + "唔开心？过嚟摸下本金主软绵绵嘅肚皮充充电啦，准你休息阵。",
                    "辛苦晒啦" + owner + "……本金主特批你摸五分钟鱼，天塌落嚟都有我陪住你。",
                    "深呼吸一下先～搬砖系搬唔完嘅，不如望住我打个滚放松下啦！"
                ]),
                action: "roll"
            };
        }

        // 4. Teasing weight / chubby
        if (hasAny(lower, ["肥", "胖", "重", "猪", "圆", "大只", "双下巴", "肚腩"])) {
            return {
                text: pick("chubby", [
                    "喂！你先肥呀！呢啲叫毛发蓬松、福气满满，识唔识欣赏贵气白猫㗎？",
                    "胡说八道！本金主只系骨架圆润少少……不过讲开又讲，罐头仲有冇呀？",
                    "哼，再讲我肥，今晚我就唔翻肚皮俾你摸！（低头舔毛）"
                ]),
                action: "groom"
            };
        }

        // 5. Praise / affection / belly rub
        if (hasAny(lower, ["可爱", "得意", "靓", "乖", "喜欢", "钟意", "爱你", "锡", "摸", "肚皮", "抱抱", "贴贴"])) {
            return {
                text: pick("love", [
                    "哼，算你有眼光啦～本金主今日心情好，特批你用手喺屏幕上慢慢顺毛！",
                    "呼噜呼噜……勉强俾你摸下肚皮啦，只准温柔啲，唔准弄乱我发型㗎！",
                    "知我靓就多啲赚小鱼干孝敬我啦，" + owner + "最醒目系你喇～"
                ]),
                action: "roll"
            };
        }

        // 6. Food / hunger / treats / water
        if (hasAny(lower, ["饿", "食", "吃", "粮", "罐头", "鱼干", "猫草", "水", "渴", "喂"])) {
            if (ctx.fullness < 45) {
                return {
                    text: "饿扁喇！！你望下个肚仔都扁晒啦，快啲点下面「添粮」或者开个小鱼干罐头俾我！",
                    action: "look"
                };
            }
            if (ctx.hydration < 45) {
                return {
                    text: "口干干呀，水碗啲水都唔够新鲜，快啲帮我加满清水啦！",
                    action: "look"
                };
            }
            if (hasAny(lower, ["猫草"])) {
                return {
                    text: ctx.grassStage >= 3
                        ? "盆猫草绿油油好靓呀！快啲点「喂猫草」俾我嚼两口清下肠胃～"
                        : "盆猫草仲努力长高紧，等多阵先至够鲜嫩好味㗎。",
                    action: "happy"
                };
            }
            return {
                text: pick("food_ok", [
                    "而家肚仔有 " + Math.round(ctx.fullness) + " 分饱～不过如果你肯开罐头（🐟），本金主绝对唔会拒绝！",
                    "啱啱先食过无耐，但小鱼干属于甜品胃，随时欢迎进贡！",
                    "粮同水都仲够，算你呢个" + owner + "今日几称职啦～"
                ]),
                action: "happy"
            };
        }

        // 7. Litter / cleanliness
        if (hasAny(lower, ["屎", "猫砂", "臭", "脏", "污糟", "洗", "梳毛", "干净", "清洁"])) {
            if (ctx.litterDirty > 0 || ctx.cleanliness < 55) {
                return {
                    text: "喂" + owner + "！右边个猫砂盆有味道喇，本金主好爱干净㗎，快啲点「铲屎梳毛」清理下！",
                    action: "groom"
                };
            }
            return {
                text: "本金主日日自己舔毛，白雪雪香喷喷，猫砂盆都干干净净！",
                action: "groom"
            };
        }

        // 8. Weather / Guangzhou window
        if (hasAny(lower, ["天气", "雨", "热", "冷", "冻", "太阳", "晒", "广州", "温度", "几度"])) {
            var tempTxt = (ctx.weather && isFinite(ctx.weather.temp)) ? (Math.round(ctx.weather.temp) + "°C") : "未知温度";
            if (ctx.weather && ctx.weather.isRain) {
                return {
                    text: "出面广州落紧雨呀（" + tempTxt + "），好彩我有把绿色小雨遮！你出街记得到带伞呀。",
                    action: "rain"
                };
            }
            if (ctx.weather && isFinite(ctx.weather.temp) && ctx.weather.temp >= 30) {
                return {
                    text: "广州今日成 " + tempTxt + " 咁热！本金主要开住细风扇吹毛毛先顶得顺～记得多饮水呀！",
                    action: "fan"
                };
            }
            return {
                text: "我望咗下窗外，广州而家大约 " + tempTxt + "。地板有阳光嗰阵，最啱摊平晒肚皮！",
                action: "sunbathe"
            };
        }

        // 9. Pomodoro / work / focus
        if (hasAny(lower, ["工作", "返工", "搬砖", "学习", "看书", "代码", "专注", "番茄", "监工", "摸鱼", "偷懒"])) {
            if (ctx.pomoActive) {
                return {
                    text: "嘘——仲剩低 " + ctx.pomoText + " 呀！专心搞掂手头嘅事，完咗有小鱼干奖励㗎！",
                    action: "look"
                };
            }
            return {
                text: "想专心做事？点上面「🍅 监工」开个番茄钟啦，本金主亲自坐镇盯住你，做完仲有小鱼干赚！",
                action: "happy"
            };
        }

        // 10. Play / yarn ball
        if (hasAny(lower, ["玩", "球", "毛线", "无聊", "闷", "运动", "跑"])) {
            return {
                text: "好呀好呀！点下面「🧶 抛毛线球」或者摇下台 iPad，睇下本金主扑球有几敏捷！",
                action: "chase"
            };
        }

        // 11. Sleep / goodnight
        if (hasAny(lower, ["晚安", "早抖", "瞓", "睡", "困", "good night", "拜拜"])) {
            return {
                text: "早抖啦" + owner + "～你可以点右上角「💡 关灯」开夜灯模式，本金主都钻返藤篮觉觉猪咯，晚安喵。",
                action: "sleep"
            };
        }

        // 12. Morning / hello / coming home
        if (hasAny(lower, ["早安", "早晨", "morning", "哈喽", "你好", "hi", "hello", "回来了", "返嚟", "下班", "放工", "在吗"])) {
            if (hour >= 0 && hour < 5) {
                return {
                    text: "哇，凌晨" + hour + "点几喇" + owner + "！仲唔去瞓觉？熬夜会甩头发㗎，本金主都眼瞓啦！",
                    action: "sleep"
                };
            }
            if (ctx.fullness < 45 || ctx.litterDirty > 0) {
                return {
                    text: "识得返嚟睇我嗱？快啲检查下饭碗同猫砂盆先啦，本金主等咗你好耐喇！",
                    action: "look"
                };
            }
            return {
                text: pick("hello", [
                    "早晨呀" + owner + "！今日精神唔错喎，过嚟顺两下毛开启好运气啦～",
                    "欢迎返到金主小窝！本金主巡视过成部旧 iPad 喇，一切正常！",
                    "喵～你一叫我，我只耳仔就郁咗一下。今日有咩好玩嘅事同我分享呀？"
                ]),
                action: "happy"
            };
        }

        // 13. Status / "what are you thinking"
        if (hasAny(lower, ["想咩", "想什么", "心情", "点呀", "怎么了", "状态", "干嘛", "做咩"])) {
            if (ctx.litterDirty > 0) {
                return { text: "我喺度思考紧……边个会主动帮我铲走右边猫砂盆嗰团嘢呢？（盯——）", action: "look" };
            }
            if (ctx.fullness < 45) {
                return { text: "满脑子都系香喷喷嘅小鱼干同猫粮……肚仔咕咕叫紧呀。", action: "look" };
            }
            if (ctx.energy < 35) {
                return { text: "眼皮有啲重……想去左边个双层藤篮度蜷埋一团打个盹。", action: "sleep" };
            }
            return {
                text: pick("thinking", [
                    "我喺度思考猫生大事：点解我咁靓仔，而且住喺台复古 iPad 入面都咁有气场？",
                    "心情 " + Math.round(ctx.mood) + " 分！发紧呆望下窗外啲云飘过，顺便等你摸我。",
                    "紧系想紧几时有下一顿小鱼干罐头啦，唔通仲要本金主自己开罐咩？"
                ]),
                action: "idle"
            };
        }

        // 14. Smart contextual fallback
        if (ctx.fullness < 30) {
            return {
                text: "讲咩都假，本金主而家肚饿到听唔入耳呀！快啲喂粮先再倾啦～",
                action: "look"
            };
        }
        if (text.indexOf("?") !== -1 || text.indexOf("？") !== -1 || hasAny(lower, ["好不好", "好唔好", "可不可以", "得唔得"])) {
            return {
                text: pick("question_fallback", [
                    "嗯……（歪头动动胡须）本金主批准咗！只要记得留返条小鱼干俾我就得。",
                    "呢个问题嘛，摸我三下下巴我就话你知答案～",
                    "听本金主嘅准没错：顺其自然，食饱瞓好最重要！"
                ]),
                action: "look"
            };
        }

        return {
            text: pick("general_fallback", [
                "我听紧㗎" + owner + "～（摇摇白尾巴）虽然我系只猫，但你讲嘅每句话我都记低咗。",
                "喵呜～讲多两句俾我听吖，你把声听落好啱伴住晒太阳。",
                "收到晒！本金主挥爪盖个印表示赞同，奖励你摸我一下啦～",
                "哼哼，有你陪我倾偈，呢台旧 iPad 即刻变得热闹晒！"
            ]),
            action: "happy"
        };
    }

    /* Layer 2: Optional BYOK OpenAI-Compatible LLM Call (Pure ES5 XMLHttpRequest) */
    function callRemoteAI(userText, history, ctx, cfg, callback) {
        var xhr = new XMLHttpRequest();
        var finished = false;

        function failAndFallback(reason) {
            if (finished) return;
            finished = true;
            var local = localSoulReply(userText, ctx, cfg);
            local.via = "local-fallback";
            local.fallbackReason = reason;
            callback(local);
        }

        try {
            xhr.open("POST", cfg.aiUrl, true);
            xhr.timeout = 15000;
            xhr.setRequestHeader("Content-Type", "application/json");
            xhr.setRequestHeader("Authorization", "Bearer " + cfg.aiKey);
        } catch (e) {
            failAndFallback("open_error");
            return;
        }

        var weatherDesc = "未知";
        if (ctx.weather && isFinite(ctx.weather.temp)) {
            weatherDesc = "广州 " + Math.round(ctx.weather.temp) + "°C" + (ctx.weather.isRain ? " 有雨" : " 晴好");
        }

        var sysPrompt =
            "你是『金主』，一只住在主人旧 iPad mini 1 温馨像素房间里的银白渐层胖猫。" +
            "你的经典口头禅是『我唔系宠物，我系金主』。" +
            "性格：傲娇、嘴硬心软、护短、偶尔臭美，说话自然夹杂亲切易懂的粤语口语（如本金主、唔系、咩呀、俾我、早抖），让普通话和粤语用户都能看懂。" +
            "主人称呼：『" + (cfg.ownerName || "铲屎官") + "』。" +
            "你当前真实状态：饱腹=" + Math.round(ctx.fullness) + "/100，水分=" + Math.round(ctx.hydration) + "/100，" +
            "清洁=" + Math.round(ctx.cleanliness) + "/100，心情=" + Math.round(ctx.mood) + "/100，精力=" + Math.round(ctx.energy) + "/100，" +
            "猫砂盆脏污=" + (ctx.litterDirty > 0 ? "有便便待铲" : "干净") + "，小鱼干库存=" + ctx.fishCount + "，窗外天气=" + weatherDesc +
            (ctx.pomoActive ? "，正在监督主人番茄钟专注（剩余 " + ctx.pomoText + "）" : "") + "。" +
            "要求：回复简短灵动（25~65字以内），不要使用Markdown列表；在句末附带一个最匹配的动作标签，只能从以下选一个：" +
            "[ACT:happy] [ACT:roll] [ACT:groom] [ACT:sleep] [ACT:look] [ACT:rain] [ACT:fan] [ACT:sunbathe]。";

        var messages = [{ role: "system", content: sysPrompt }];
        if (history && history.length) {
            var start = Math.max(0, history.length - 6);
            for (var i = start; i < history.length; i++) {
                var item = history[i];
                if (item && item.text) {
                    messages.push({
                        role: item.who === "user" ? "user" : "assistant",
                        content: item.text
                    });
                }
            }
        }
        messages.push({ role: "user", content: userText });

        xhr.onreadystatechange = function () {
            if (xhr.readyState !== 4 || finished) return;
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    var res = JSON.parse(xhr.responseText);
                    var content = res && res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content;
                    if (content) {
                        finished = true;
                        var parsed = parseActionTag(content);
                        parsed.via = "ai";
                        callback(parsed);
                        return;
                    }
                } catch (e2) {}
            }
            failAndFallback("http_" + xhr.status);
        };

        xhr.onerror = function () { failAndFallback("network_error"); };
        xhr.ontimeout = function () { failAndFallback("timeout"); };

        try {
            xhr.send(JSON.stringify({
                model: cfg.aiModel || "deepseek-chat",
                messages: messages,
                temperature: 0.85,
                max_tokens: 160
            }));
        } catch (e3) {
            failAndFallback("send_error");
        }
    }

    var JinzhuPetBrain = {
        getConfig: loadConfig,
        saveConfig: saveConfig,

        isRemoteActive: function () {
            var cfg = loadConfig();
            return !!(cfg.aiEnabled && cfg.aiKey && cfg.aiUrl);
        },

        reply: function (userText, history, context, callback) {
            var cfg = loadConfig();
            if (cfg.aiEnabled && cfg.aiKey && cfg.aiUrl) {
                callRemoteAI(userText, history, context, cfg, callback);
            } else {
                var res = localSoulReply(userText, context, cfg);
                res.via = "local";
                setTimeout(function () {
                    callback(res);
                }, 220);
            }
        },

        proactiveLine: function (context) {
            var cfg = loadConfig();
            var owner = cfg.ownerName || "铲屎官";
            var hour = (new Date()).getHours();

            if (context.pomoActive) {
                return pick("pomo_watch", [
                    "专心啲呀" + owner + "，本金主睁大对眼监工紧㗎！",
                    "唔准偷偷碌手机，搞掂呢轮就有小鱼干奖励～",
                    "加油加油，仲差少少就完成今轮专注喇！"
                ]);
            }
            if (context.litterDirty > 0) {
                return "喵呜！猫砂盆有味道喇，" + owner + "快啲拎铲子过嚟救驾！";
            }
            if (context.fullness < 32) {
                return "肚仔扁晒喇……" + owner + "系咪忘记本金主未开饭呀？";
            }
            if (context.hydration < 32) {
                return "水碗见底啦，本金主想饮啖新鲜水呀～";
            }
            if (context.weather && context.weather.isRain) {
                return "窗外广州落紧雨，听住雨声喺屋企发呆最舒服。";
            }
            if (hour >= 23 || hour < 5) {
                return "夜深喇，如果眼瞓就点右上角「关灯」一齐睡觉啦…呼噜～";
            }
            return pick("idle_chatter", [
                "我唔系宠物，我系金主。（优雅舔爪）",
                "今日阳光几好，最啱摊喺地毯度晒软毛毛～",
                "喂" + owner + "，得闲就用手滑下我背脊顺下毛啦！",
                "点下面对话框同我倾两句偈吖，本金主随时奉陪～"
            ]);
        }
    };

    window.JinzhuPetBrain = JinzhuPetBrain;
})(window);
