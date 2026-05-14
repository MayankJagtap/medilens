let CU = { name: '', email: '', age: '', blood: '', country: 'India', height: '', weight: '', diabetes: 'no' };
let otp = { login: '', reg: '' };
let otpSent = { login: false, reg: false };
let regOtpVerified = false;

// Page Navigation
function go(p) {
    document.querySelectorAll('.page').forEach(x => x.classList.remove('active'));
    document.getElementById('page-' + p).classList.add('active');
    window.scrollTo(0, 0);
    if (p === 'dashboard') {
        let h = new Date().getHours();
        let g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
        document.getElementById('dGrt').textContent = g + ', ' + (CU.name || 'User') + "! Here's your health overview.";
        updateProfile();
    }
    document.getElementById('main-nav').style.display = p === 'dashboard' ? 'none' : 'flex';
}

// Smooth Scroll
function navScroll(id) {
    if (!document.getElementById('page-home').classList.contains('active')) { go('home'); }
    setTimeout(() => { let el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 200);
}

// Login/Register Tabs
function swTab(t) {
    document.querySelectorAll('#page-login .tabs2 .tab2').forEach((e, i) => e.classList.toggle('on', i === (t === 'in' ? 0 : 1)));
    document.getElementById('form-in').style.display = t === 'in' ? 'block' : 'none';
    document.getElementById('form-up').style.display = t === 'up' ? 'block' : 'none';
    document.getElementById('lt').textContent = t === 'in' ? 'Welcome back' : 'Create account';
    document.getElementById('ls').textContent = t === 'in' ? 'Sign in to your health dashboard' : 'Build your personal health profile';
    clrMsg();
}

// Auth Method Switch (Password/OTP)
function swAuth(a) {
    document.getElementById('aPw').classList.toggle('on', a === 'pw');
    document.getElementById('aOtp').classList.toggle('on', a === 'otp');
    document.getElementById('authPw').style.display = a === 'pw' ? 'block' : 'none';
    document.getElementById('authOtp').style.display = a === 'otp' ? 'block' : 'none';
    clrMsg();
}

function showMsg(t, type) { let m = document.getElementById('lmsg'); m.textContent = t; m.className = 'msg ' + (type === 'ok' ? 'ok' : 'err'); }
function clrMsg() { let m = document.getElementById('lmsg'); m.textContent = ''; m.className = 'msg'; }

// OTP Logic
function sendOtp(ctx) {
    let ph = (ctx === 'login' ? document.getElementById('lPhone') : document.getElementById('rPhone')).value.trim();
    if (!ph || ph.replace(/\D/g, '').length < 10) { showMsg('Enter a valid 10-digit mobile number', 'err'); return; }
    let code = Math.floor(100000 + Math.random() * 900000).toString();
    otp[ctx === 'login' ? 'login' : 'reg'] = code;
    otpSent[ctx === 'login' ? 'login' : 'reg'] = true;
    showMsg('OTP sent to ' + ph + ' (Demo OTP: ' + code + ')', 'ok');
    if (ctx === 'login') {
        document.getElementById('otpBoxWrap').style.display = 'block';
        document.getElementById('lOtpHint').textContent = 'Expires in 10 min';
        document.getElementById('lOtpHint').className = 'otp-hint sent';
        document.getElementById('lo0').focus();
    } else {
        document.getElementById('regOtpWrap').style.display = 'block';
        document.getElementById('rOtpHint').textContent = 'Expires in 10 min';
        document.getElementById('rOtpHint').className = 'otp-hint sent';
        document.getElementById('ro0').focus();
    }
}

function onext(el, i, pfx) {
    if (el.value && i < 5) document.getElementById(pfx + (i + 1)).focus();
    if (i === 5 && pfx === 'ro') {
        let v = [0, 1, 2, 3, 4, 5].map(j => document.getElementById('ro' + j).value).join('');
        if (v === otp.reg) { document.getElementById('rOtpHint').textContent = '✓ Mobile verified successfully'; document.getElementById('rOtpHint').className = 'otp-hint sent'; regOtpVerified = true; }
        else document.getElementById('rOtpHint').textContent = 'Incorrect OTP — try again';
    }
    if (i === 5 && pfx === 'lo') {
        let v = [0, 1, 2, 3, 4, 5].map(j => document.getElementById('lo' + j).value).join('');
        if (v === otp.login) { document.getElementById('lOtpHint').textContent = '✓ OTP verified'; document.getElementById('lOtpHint').className = 'otp-hint sent'; }
        else document.getElementById('lOtpHint').textContent = 'Incorrect OTP';
    }
}

// --- UPDATED LOGIN: MySQL Integration ---
function doLogin() {
    let e = document.getElementById('lEmail').value.trim();
    let p = document.getElementById('lPass').value;
    if (!e) { showMsg('Enter your email', 'err'); return; }
    if (!p) { showMsg('Enter your password', 'err'); return; }

    const formData = new FormData();
    formData.append('email', e);
    formData.append('password', p);

    fetch('/api/login', { method: 'POST', body: formData })
    .then(res => res.json())
    .then(data => {
        if (data.status === 'success') {
            // Dashboard refresh hone se pehle CU me MySQL ka sara data bharna
            CU = {
                name: data.user.name,
                email: data.user.email,
                age: data.user.age,
                blood: data.user.blood_group,
                country: data.user.country,
                height: data.user.height,
                weight: data.user.weight,
                diabetes: data.user.diabetes
            };
            showMsg('Login successful!', 'ok');
            setTimeout(() => go('dashboard'), 800);
        } else {
            showMsg(data.message, 'err');
        }
    })
    .catch(err => showMsg('Connection error', 'err'));
}

// --- REGISTER: MySQL Integration ---
function doRegister() {
    const n = document.getElementById('rName').value.trim();
    const a = document.getElementById('rAge').value;
    const e = document.getElementById('rEmail').value.trim();
    const ph = document.getElementById('rPhone').value.trim();
    const c = document.getElementById('rCountry').value;
    const h = document.getElementById('rHeight').value;
    const w = document.getElementById('rWeight').value;
    const g = document.getElementById('rGender').value;
    const b = document.getElementById('rBlood').value;
    const d = document.getElementById('rDiabetes').value;
    const cond = document.getElementById('rConditions').value;
    const p = document.getElementById('rPass').value;

    if (!n || !e || !ph || !p || !regOtpVerified) {
        alert("Please fill all required fields and verify OTP.");
        return;
    }

    const formData = new FormData();
    formData.append('name', n); formData.append('age', a); formData.append('email', e);
    formData.append('phone', ph); formData.append('country', c); formData.append('height', h);
    formData.append('weight', w); formData.append('gender', g); formData.append('blood', b);
    formData.append('diabetes', d); formData.append('conditions', cond); formData.append('password', p);

    fetch('/api/register', { method: 'POST', body: formData })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                alert("Registration Successful! Now please Sign In.");
                swTab('in');
            } else { alert("Error: " + data.message); }
        })
        .catch(err => alert("Server Error: MySQL connected?"));
}

// Dashboard Views
function dv(v) {
    ['overview', 'analyze', 'history', 'profile', 'backend'].forEach(x => {
        let el = document.getElementById('dv-' + x);
        if (el) el.style.display = x === v ? 'block' : 'none';
    });
    document.querySelectorAll('.smenu li a').forEach((a, i) => {
        a.classList.toggle('on', ['overview', 'analyze', 'history', 'profile', 'backend'].indexOf(v) === i);
    });
}

function updateProfile() {
    if (CU.name) {
        let init = CU.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        document.getElementById('pcAv').textContent = init || '?';
        document.getElementById('pcName').textContent = CU.name;
        document.getElementById('pcEmail').textContent = CU.email || '—';
        document.getElementById('pcAge').textContent = CU.age ? CU.age + ' yrs' : '—';
        document.getElementById('pcBlood').textContent = CU.blood || '—';
        document.getElementById('pcCountry').textContent = CU.country || '—';
        document.getElementById('pcHeight').textContent = CU.height || '—';
        document.getElementById('pcWeight').textContent = CU.weight || '—';
        document.getElementById('pcDiabetes').textContent = CU.diabetes || '—';
    }
}

// Initializations
window.addEventListener('load', () => {
    let c = document.getElementById('dnaC');
    if (c) {
        c.width = c.offsetWidth; c.height = 220;
        let ctx = c.getContext('2d'), t = 0;
        function draw() {
            ctx.clearRect(0, 0, c.width, c.height);
            let cx = c.width / 2;
            for (let y = 0; y < 220; y += 5) {
                let ph = (y / 220) * Math.PI * 4 + t;
                let x1 = cx + Math.sin(ph) * 44, x2 = cx + Math.sin(ph + Math.PI) * 44;
                let al = 0.45 + 0.35 * Math.abs(Math.cos(ph));
                ctx.fillStyle = 'rgba(20,85,164,' + al + ')';
                ctx.beginPath(); ctx.arc(x1, y, 3.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'rgba(13,61,122,' + al + ')';
                ctx.beginPath(); ctx.arc(x2, y, 3.5, 0, Math.PI * 2); ctx.fill();
                if (y % 28 === 0) { ctx.strokeStyle = 'rgba(70,140,220,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); }
            }
            t += 0.018; requestAnimationFrame(draw);
        }
        draw();
    }
    dv('overview');

    // Contact Form (MongoDB)
    const contactForm = document.getElementById('queryForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const btn = document.getElementById('submitBtn');
            if (btn) { btn.innerText = "Processing..."; btn.disabled = true; }
            fetch('/submit_query', { method: 'POST', body: new FormData(this) })
                .then(res => res.json())
                .then(data => {
                    if (data.status === 'success') { alert("Success: Query Submitted Successfully!"); contactForm.reset(); }
                    else { alert("Error: " + data.message); }
                })
                .catch(err => alert("Server/DB Error"))
                .finally(() => { if (btn) { btn.innerText = "Send Message"; btn.disabled = false; } });
        });
    }
});


const reportUpload = document.getElementById('reportUpload');

if (reportUpload) {
    reportUpload.addEventListener('change', async function () {
        const file = this.files[0];
        if (!file) return;

        document.getElementById('scanSt').style.display = 'block';
        document.getElementById('resView').style.display = 'none';

        const formData = new FormData();
        formData.append('report', file);

        try {
            const response = await fetch('/api/upload-report', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            document.getElementById('scanSt').style.display = 'none';

            if (result.status === 'success') {
                document.getElementById('resView').style.display = 'block';
                document.getElementById('ocrText').innerText = result.ocr_text;
                document.getElementById('aiSummary').innerHTML = result.summary;
            } else {
                alert(result.message);
            }
        } catch (error) {
            document.getElementById('scanSt').style.display = 'none';
            alert('Upload failed');
        }
    });
}