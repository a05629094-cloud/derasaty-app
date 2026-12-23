const STORAGE_KEY = 'derasaty-data-v1';
const APP_CREDIT = 'صانع التطبيق: علي أحمد';
const REMINDER_KEY = 'derasaty-reminders-enabled';
const LAST_REMINDER_KEY = 'derasaty-last-reminder';
const TASK_EMOJIS = ['📚','✏️','📝','🧮','🔬','🌍','🎓','⭐'];
const seed = {
  subjects: [],
  tasks: [],
  sessions: [],
  exams: [],
  grades: [],
  week: {},
  profile: {name:'', stage:'', school:''}
};
const cloneData = value => JSON.parse(JSON.stringify(value));
const makeId = () => (window.crypto && typeof window.crypto['randomUUID'] === 'function') ? window.crypto['randomUUID']() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || cloneData(seed); }
catch { data = cloneData(seed); }
data.focusLog = Array.isArray(data.focusLog) ? data.focusLog : [];
data.week = data.week && typeof data.week === 'object' ? data.week : {};
['subjects', 'tasks', 'sessions', 'grades', 'exams'].forEach(key => { data[key] = Array.isArray(data[key]) ? data[key] : []; });
data.profile = data.profile && typeof data.profile === 'object' ? data.profile : { name: '', stage: '', school: '' };
data.dailyGoalMinutes = Number(data.dailyGoalMinutes) || 60;
data.subjects.forEach(subject => {
  subject.lessons = Array.isArray(subject.lessons) ? subject.lessons : [];
  subject.flashcards = Array.isArray(subject.flashcards) ? subject.flashcards : [];
  subject.color = subject.color || '#DCEBE1';
  subject.icon = subject.icon || 'أ';
  subject.detail = subject.detail || '';
});
const cloudConfig = window.DARASTY_SUPABASE || {};
let cloudReady = false;
let cloud = null;
const RECOVERY_TAB_KEY='derasaty-recovery-account-v1';
const initialRecoveryIntent=new URLSearchParams(location.hash.slice(1)).get('type')==='recovery';
const initialRecoveryError=new URLSearchParams(location.hash.slice(1)).has('error_code');
let recoveryAccountId='';
try{recoveryAccountId=sessionStorage.getItem(RECOVERY_TAB_KEY)||'';}catch{}
function setRecoveryAccount(userId){
  recoveryAccountId=userId||'';
  try{if(recoveryAccountId)sessionStorage.setItem(RECOVERY_TAB_KEY,recoveryAccountId);else sessionStorage.removeItem(RECOVERY_TAB_KEY);}catch{}
}

function initializeCloudClient(){
  cloudReady=Boolean(cloudConfig.url&&cloudConfig.publishableKey&&window.supabase?.createClient);
  cloud=cloudReady?window.supabase.createClient(cloudConfig.url,cloudConfig.publishableKey):null;
  if(cloud)cloud.auth.onAuthStateChange((event,session)=>{
    if(event==='PASSWORD_RECOVERY'&&session?.user?.id){
      setRecoveryAccount(session.user.id);
      setTimeout(()=>openPasswordRecovery(session.user.id),0);
    }else if(event==='SIGNED_OUT'){setRecoveryAccount('');}
  });
  return cloudReady;
}
initializeCloudClient();
const isOffline=()=>navigator.onLine===false;
const OFFLINE_NOTE='مفيش نت دلوقتي — التطبيق شغال وبياناتك محفوظة على جهازك، والمزامنة هتشتغل أول ما الشبكة ترجع.';
let currentUser = null;
let cloudTimer;
const $ = (selector) => document.querySelector(selector);
const AVATAR_CACHE_PREFIX='derasaty-avatar-v1:';
const avatarMemory=new Map();
const avatarUnsaved=new Set();
const avatarWrites=new Map();
let avatarLegacyCloud=null;
const avatarScope=()=>currentUser?.id||'guest';
function avatarDataValue(value){
  return typeof value==='string'&&value.length<=160000&&/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)?value:null;
}
function avatarRecord(scope){
  if(avatarUnsaved.has(scope))return avatarMemory.get(scope)||null;
  try{
    const value=JSON.parse(localStorage.getItem(AVATAR_CACHE_PREFIX+scope)||'null');
    if(value&&typeof value.revision==='string'&&(value.image===null||avatarDataValue(value.image)))return value;
  }catch{}
  return avatarMemory.get(scope)||null;
}
function rememberAvatar(scope,value){
  avatarMemory.set(scope,value);
  try{localStorage.setItem(AVATAR_CACHE_PREFIX+scope,JSON.stringify(value));avatarUnsaved.delete(scope);return true;}
  catch{avatarUnsaved.add(scope);return false;}
}
function providerAvatar(){
  const user=currentUser;
  const provider=user?.app_metadata?.provider;
  const candidate=user?.user_metadata?.avatar_url||user?.user_metadata?.picture;
  if(typeof candidate!=='string')return '';
  try{
    const url=new URL(candidate);
    if(url.protocol!=='https:'||url.username||url.password)return '';
    if((provider==='google'&&url.hostname==='lh3.googleusercontent.com')||(provider==='github'&&url.hostname==='avatars.githubusercontent.com'))return url.href;
  }catch{}
  return '';
}
function currentAvatar(){
  const scope=avatarScope();
  const record=avatarRecord(scope);
  if(record)return record.image||'';
  if(currentUser)return (avatarLegacyCloud?.userId===scope?avatarDataValue(avatarLegacyCloud.image):null)||providerAvatar();
  return avatarDataValue(data.profile?.avatarData)||'';
}
function drawAvatar(target,image,initial,description){
  if(!target)return;
  if(!image){target.textContent=initial;return;}
  const img=document.createElement('img');img.alt=description;img.referrerPolicy='no-referrer';
  img.addEventListener('error',()=>{if(img.parentElement===target)target.textContent=initial;},{once:true});
  img.src=image;target.replaceChildren(img);
}
async function flushAvatar(userId){
  if(!cloud||!userId||currentUser?.id!==userId||isOffline())return false;
  if(avatarWrites.has(userId))return avatarWrites.get(userId);
  const run=(async()=>{
    while(currentUser?.id===userId){
      const item=avatarRecord(userId);
      if(!item?.pending)return true;
      try{
        const {error}=await cloud.from('derasaty_profile_avatars').upsert({user_id:userId,avatar_data:item.image},{onConflict:'user_id'});
        if(error)return false;
        if(avatarRecord(userId)?.revision===item.revision)rememberAvatar(userId,{...item,pending:false});
        if(currentUser?.id===userId)renderProfile();
      }catch{return false;}
    }
    return false;
  })();
  avatarWrites.set(userId,run);
  try{return await run;}finally{avatarWrites.delete(userId);}
}
async function hydrateAvatar(userId){
  if(!cloud||currentUser?.id!==userId||isOffline())return;
  const start=avatarRecord(userId);
  if(start?.pending){void flushAvatar(userId);return;}
  try{
    const {data:row,error}=await cloud.from('derasaty_profile_avatars').select('avatar_data').eq('user_id',userId).maybeSingle();
    if(error||currentUser?.id!==userId)return;
    const latest=avatarRecord(userId);
    if(latest?.pending||latest?.revision!==start?.revision)return;
    if(row){
      const image=avatarDataValue(row.avatar_data);
      if(image||row.avatar_data===null)rememberAvatar(userId,{image,pending:false,revision:makeId()});
    }
    renderProfile();
  }catch{}
}
function setAvatar(image){
  const scope=avatarScope();
  const item={image:avatarDataValue(image),pending:scope!=='guest',revision:makeId()};
  const durable=rememberAvatar(scope,item);
  if(scope==='guest'){
    if(!durable)showToast('الصورة ما اتحفظتش على الجهاز. جرّب صورة أصغر.');
    else showToast('الصورة اتحفظت على الجهاز.');
  }else{
    void flushAvatar(scope).then(ok=>{
      if(currentUser?.id!==scope||avatarRecord(scope)?.revision!==item.revision)return;
      if(ok)showToast('الصورة اتحفظت في حسابك.');
      else if(durable)showToast('الصورة محفوظة على الجهاز وهتتزامن لما الاتصال يرجع.');
      else showToast('مقدرناش نحفظ الصورة. جرّب تاني والنت شغال.');
    });
  }
}

const HERO_SCENE_KEY = 'derasaty-hero-scene-v1';
function chooseHeroScene() {
  const previous = Number(localStorage.getItem(HERO_SCENE_KEY));
  const options = [0, 1, 2, 3].filter(scene => scene !== previous);
  const scene = options[Math.floor(Math.random() * options.length)];
  $('#heroArt').dataset.scene = String(scene);
  $('#heroPanel').dataset.scene = String(scene);
  $('#heroPanel').style.backgroundImage=`linear-gradient(270deg,#183a32bf 0%,#183a3270 53%,#183a3220 100%),url('./study-scene-${scene+1}.svg')`;
  $('#heroPanel').style.backgroundPosition='center';
  $('#heroPanel').style.backgroundSize='cover';
  localStorage.setItem(HERO_SCENE_KEY, String(scene));
}
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const subjectFor = id => data.subjects.find(subject => subject.id === id);
const dayKey = date => { const d = new Date(date); d.setHours(0,0,0,0); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); scheduleCloudSave(); }
const arDigits = value => String(value == null ? '' : value).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
let activeLessonSubjectId = null;
let focusTimerId = null;
let focusSecondsLeft = 25 * 60;
let focusMode = 'study';

function renderLessonList() {
  const subject = data.subjects.find(item => item.id === activeLessonSubjectId);
  const list = $('#lessonList');
  const empty = $('#emptyLessons');
  if (!subject || !list || !empty) return;
  subject.lessons = Array.isArray(subject.lessons) ? subject.lessons : [];
  $('#lessonSubjectName').textContent = subject.name;
  list.replaceChildren();
  empty.hidden = subject.lessons.length > 0;
  subject.lessons.forEach(lesson => {
    const row = document.createElement('div');
    row.className = `lesson-row${lesson.done ? ' done' : ''}`;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(lesson.done);
    checkbox.setAttribute('aria-label', `إتمام ${lesson.name}`);
    const name = document.createElement('span');
    name.className = 'lesson-name';
    name.textContent = lesson.name;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'lesson-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `حذف ${lesson.name}`);
    checkbox.addEventListener('change', () => {
      lesson.done = checkbox.checked;
      save();
      renderLessonList();
    });
    remove.addEventListener('click', () => {
      subject.lessons = subject.lessons.filter(item => item.id !== lesson.id);
      save();
      renderLessonList();
    });
    row.append(checkbox, name, remove);
    if(typeof window.__dsVoiceAttach==='function'){try{window.__dsVoiceAttach(row,subject,lesson);}catch{}}
    list.append(row);
  });
}

function openLessonManager(subjectId) {
  activeLessonSubjectId = subjectId;
  renderLessonList();
  $('#lessonDialog').showModal();
}

function showTaskMotivation(task) {
  const messages = [
    'أحسنت! كل خطوة صغيرة تقرّبك من هدفك 🌟',
    'إنجاز رائع! استمر، أنت قادر على المزيد 💪',
    'ممتاز! مهمة خلصت وخطوة جديدة للأمام 🎉',
    'برافو عليك! تعبك اليوم يصنع نجاحك بكرة 📚',
    'فخورين بإنجازك! خذ نفسًا وواصل طريقك ✨'
  ];
  playSuccessChime();
  $('#motivationTaskName').textContent = task.name;
  $('#motivationMessage').textContent = messages[Math.floor(Math.random() * messages.length)];
  $('#motivationDialog').showModal();
}

let activeFlashcardSubjectId = null;

function playSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.28, ctx.currentTime);
    master.connect(ctx.destination);
    [
      { frequency: 659.25, delay: 0, length: 0.75 },
      { frequency: 830.61, delay: 0.20, length: 0.85 },
      { frequency: 987.77, delay: 0.40, length: 0.95 },
      { frequency: 1318.51, delay: 0.62, length: 1.15 }
    ].forEach(note => {
      const start = ctx.currentTime + note.delay;
      const oscillator = ctx.createOscillator();
      const volume = ctx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(note.frequency, start);
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + note.length);
      oscillator.connect(volume);
      volume.connect(master);
      oscillator.start(start);
      oscillator.stop(start + note.length + 0.03);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1900);
  } catch {}
}

function currentStudyStreak() {
  const activeDays = new Set();
  Object.entries(data.week || {}).forEach(([day, count]) => { if (Number(count) > 0) activeDays.add(day); });
  (data.focusLog || []).forEach(entry => { if (entry.finishedAt) activeDays.add(dayKey(new Date(entry.finishedAt))); });
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activeDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  if (!activeDays.has(dayKey(cursor))) return 0;
  let streak = 0;
  while (activeDays.has(dayKey(cursor)) && streak < 3650) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function updateDailyGoalUi() {
  const targetInput = $('#dailyGoalInput');
  if (!targetInput) return;
  const target = Math.max(15, Math.min(600, Number(data.dailyGoalMinutes) || 60));
  data.dailyGoalMinutes = target;
  if (document.activeElement !== targetInput) targetInput.value = target;
  const today = dayKey(new Date());
  const minutes = (data.focusLog || []).filter(entry => entry.finishedAt && dayKey(new Date(entry.finishedAt)) === today)
    .reduce((sum, entry) => sum + Number(entry.minutes || 25), 0);
  $('#dailyGoalMinutes').textContent = minutes;
  $('#dailyGoalTarget').textContent = target;
  $('#dailyGoalBar').style.width = `${Math.min(100, Math.round(minutes / target * 100))}%`;
  $('#dailyGoalMessage').textContent = minutes >= target ? 'حققت هدفك اليوم! ممتاز 🎉' : `باقي ${target - minutes} دقيقة على هدفك.`;
  const streak = currentStudyStreak();
  const streakLabel = $('#studyStreak');
  streakLabel.dataset.days = String(streak);
  streakLabel.textContent = streak >= 7 ? `${streak} أيام متتالية · بطل الأسبوع!` : `سلسلة إنجازك: ${streak} يوم`;
}

function renderFlashcardList() {
  const subject = data.subjects.find(item => item.id === activeFlashcardSubjectId);
  const list = $('#flashcardList');
  const empty = $('#emptyFlashcards');
  if (!subject || !list || !empty) return;
  subject.flashcards = Array.isArray(subject.flashcards) ? subject.flashcards : [];
  $('#flashcardSubjectName').textContent = subject.name;
  list.replaceChildren();
  empty.hidden = subject.flashcards.length > 0;
  subject.flashcards.forEach(card => {
    const item = document.createElement('article');
    item.className = 'flashcard-item';
    const question = document.createElement('strong');
    question.className = 'flashcard-question';
    question.textContent = card.question;
    const answer = document.createElement('p');
    answer.className = 'flashcard-answer';
    answer.textContent = card.answer;
    answer.hidden = true;
    const actions = document.createElement('div');
    actions.className = 'flashcard-actions';
    const reveal = document.createElement('button');
    reveal.type = 'button';
    reveal.className = 'outline-button flashcard-reveal';
    reveal.textContent = 'اظهر الإجابة';
    reveal.addEventListener('click', () => {
      answer.hidden = !answer.hidden;
      reveal.textContent = answer.hidden ? 'اظهر الإجابة' : 'اخفِ الإجابة';
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'lesson-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'حذف البطاقة');
    remove.addEventListener('click', () => {
      subject.flashcards = subject.flashcards.filter(entry => entry.id !== card.id);
      save();
      renderFlashcardList();
    });
    actions.append(reveal, remove);
    item.append(question, answer, actions);
    list.append(item);
  });
}

function openFlashcards(subjectId) {
  activeFlashcardSubjectId = subjectId;
  renderFlashcardList();
  $('#flashcardDialog').showModal();
}

function updateFocusUi() {
  const clock = $('#focusClock');
  if (!clock) return;
  const minutes = Math.floor(focusSecondsLeft / 60);
  const seconds = focusSecondsLeft % 60;
  clock.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  $('#focusModeLabel').textContent = focusMode === 'study' ? 'وقت المذاكرة' : 'وقت الراحة';
  const logs = data.focusLog || [];
  const total = logs.reduce((sum, entry) => sum + Number(entry.minutes || 25), 0);
  $('#focusStats').textContent = `أنجزت ${logs.length} جلسة تركيز · ${total} دقيقة`;
  updateDailyGoalUi();
}

function finishFocusPhase() {
  clearInterval(focusTimerId);
  focusTimerId = null;
  if (focusMode === 'study') {
    const spent = Math.max(1, Math.round((25 * 60 - Math.max(0, focusSecondsLeft)) / 60)) || 25;
    data.focusLog.push({
      id: makeId(),
      minutes: spent,
      subject: $('#focusSubject').value,
      task: $('#focusTask').value,
      finishedAt: new Date().toISOString()
    });
    save();
    showToast('أحسنت! انتهت جلسة التركيز. خذ راحة 5 دقائق ☕');
    focusMode = 'break';
    focusSecondsLeft = 5 * 60;
    $('#focusStart').textContent = 'ابدأ الراحة';
  } else {
    showToast('انتهت الراحة. جاهز لجلسة مذاكرة جديدة؟ 📚');
    focusMode = 'study';
    focusSecondsLeft = 25 * 60;
    $('#focusStart').textContent = 'ابدأ المذاكرة';
  }
  updateFocusUi();
}

function updateFocusOptions() {
  const subjectSelect = $('#focusSubject');
  const taskSelect = $('#focusTask');
  if (!subjectSelect || !taskSelect) return;
  const previousSubject = subjectSelect.value;
  const previousTask = taskSelect.value;
  subjectSelect.replaceChildren(new Option('اختر المادة (اختياري)', ''));
  data.subjects.forEach(subject => subjectSelect.add(new Option(subject.name, subject.id)));
  if (data.subjects.some(subject => subject.id === previousSubject)) subjectSelect.value = previousSubject;
  taskSelect.replaceChildren(new Option('اختر المهمة (اختياري)', ''));
  data.tasks.filter(task => !task.done).forEach(task => taskSelect.add(new Option(task.name, task.id)));
  if (data.tasks.some(task => task.id === previousTask && !task.done)) taskSelect.value = previousTask;
}

function ensureFeatureUi() {
  const hero = $('#heroPanel');
  if (hero && !$('#focusTimer')) {
    const timer = document.createElement('section');
    timer.id = 'focusTimer';
    timer.className = 'focus-timer card';
    timer.innerHTML = `<div class="focus-intro"><p class="eyebrow">ركّز خطوة بخطوة</p><h2>مؤقّت المذاكرة</h2><p>25 دقيقة تركيز ثم 5 دقائق راحة</p><label>المادة<select id="focusSubject"></select></label><label>المهمة<select id="focusTask"></select></label></div><div class="focus-clock-area"><span id="focusModeLabel">وقت المذاكرة</span><strong id="focusClock">25:00</strong><div class="focus-buttons"><button id="focusStart" type="button">ابدأ المذاكرة</button><button id="focusReset" type="button">إعادة</button></div><small id="focusStats">أنجزت 0 جلسة · 0 دقيقة</small></div><section class="daily-target"><div class="daily-target-heading"><div><p class="eyebrow">هدفي اليوم</p><strong><span id="dailyGoalMinutes">0</span> / <span id="dailyGoalTarget">60</span> دقيقة</strong></div><label>الهدف بالدقائق<input id="dailyGoalInput" type="number" min="15" max="600" step="15" value="60"></label></div><div class="daily-target-bar"><span id="dailyGoalBar"></span></div><div class="daily-target-foot"><span id="dailyGoalMessage"></span><strong id="studyStreak">🔥 سلسلة إنجازك: 0 يوم</strong></div></section>`;
    hero.after(timer);
  }
  if (!$('#lessonDialog')) {
    const dialog = document.createElement('dialog');
    dialog.id = 'lessonDialog';
    dialog.className = 'feature-dialog';
    dialog.innerHTML = `<div class="dialog-header"><div><p class="eyebrow">دروس المادة</p><h2 id="lessonSubjectName"></h2></div><button class="close-button" id="closeLessons" type="button" aria-label="إغلاق">×</button></div><form id="lessonForm"><label>اسم الدرس<input id="lessonNameInput" maxlength="100" required placeholder="اكتب اسم الدرس"></label><button class="button button-primary" type="submit">＋ أضف الدرس</button></form><p id="emptyLessons" class="empty-state">اكتب أسماء دروس المادة هنا، ثم علّم على الدرس بعد الانتهاء منه.</p><div id="lessonList" class="lesson-list"></div>`;
    document.body.append(dialog);
  }
  if (!$('#flashcardDialog')) {
    const dialog = document.createElement('dialog');
    dialog.id = 'flashcardDialog';
    dialog.className = 'feature-dialog';
    dialog.innerHTML = `<div class="dialog-header"><div><p class="eyebrow">بطاقات مراجعة</p><h2 id="flashcardSubjectName"></h2></div><button class="close-button" id="closeFlashcards" type="button" aria-label="إغلاق">×</button></div><form id="flashcardForm"><label>السؤال<textarea id="flashcardQuestion" rows="2" maxlength="300" required placeholder="اكتب سؤالًا للمراجعة"></textarea></label><label>الإجابة<textarea id="flashcardAnswer" rows="2" maxlength="500" required placeholder="اكتب الإجابة"></textarea></label><button class="button button-primary" type="submit">＋ أضف بطاقة</button></form><p id="emptyFlashcards" class="empty-state">أضف سؤالًا وإجابته، ثم اختبر ذاكرتك بإخفاء الإجابة.</p><div id="flashcardList" class="flashcard-list"></div>`;
    document.body.append(dialog);
  }
  if (!$('#motivationDialog')) {
    const dialog = document.createElement('dialog');
    dialog.id = 'motivationDialog';
    dialog.className = 'feature-dialog motivation-dialog';
    dialog.innerHTML = `<button class="close-button motivation-close" id="closeMotivation" type="button" aria-label="إغلاق">×</button><div class="motivation-emoji">🎉</div><p class="eyebrow">إنجاز جديد</p><h2 id="motivationTaskName"></h2><p id="motivationMessage"></p>`;
    document.body.append(dialog);
  }
  $('#closeLessons').addEventListener('click', () => $('#lessonDialog').close());
  $('#closeFlashcards').addEventListener('click', () => $('#flashcardDialog').close());
  $('#flashcardForm').addEventListener('submit', event => {
    event.preventDefault();
    const subject = data.subjects.find(item => item.id === activeFlashcardSubjectId);
    const question = $('#flashcardQuestion').value.trim();
    const answer = $('#flashcardAnswer').value.trim();
    if (!subject || !question || !answer) return;
    subject.flashcards = Array.isArray(subject.flashcards) ? subject.flashcards : [];
    subject.flashcards.push({ id: makeId(), question, answer });
    $('#flashcardQuestion').value = '';
    $('#flashcardAnswer').value = '';
    save();
    renderFlashcardList();
    showToast('تمت إضافة بطاقة المراجعة 📚');
  });
  $('#dailyGoalInput').addEventListener('change', () => {
    data.dailyGoalMinutes = Math.max(15, Math.min(600, Number($('#dailyGoalInput').value) || 60));
    save();
    updateDailyGoalUi();
  });
  $('#closeMotivation').addEventListener('click', () => $('#motivationDialog').close());
  $('#lessonForm').addEventListener('submit', event => {
    event.preventDefault();
    const name = $('#lessonNameInput').value.trim();
    const subject = data.subjects.find(item => item.id === activeLessonSubjectId);
    if (!name || !subject) return;
    subject.lessons = Array.isArray(subject.lessons) ? subject.lessons : [];
    subject.lessons.push({ id: makeId(), name, done: false });
    $('#lessonNameInput').value = '';
    save();
    renderLessonList();
    showToast('تمت إضافة الدرس للمادة 📚');
  });
  $('#focusStart').addEventListener('click', () => {
    if (focusTimerId) {
      clearInterval(focusTimerId);
      focusTimerId = null;
      $('#focusStart').textContent = 'متابعة';
      return;
    }
    $('#focusStart').textContent = 'إيقاف مؤقت';
    focusTimerId = setInterval(() => {
      focusSecondsLeft -= 1;
      if (focusSecondsLeft <= 0) { focusSecondsLeft = 0; updateFocusUi(); finishFocusPhase(); }
      else updateFocusUi();
    }, 1000);
  });
  $('#focusReset').addEventListener('click', () => {
    clearInterval(focusTimerId);
    focusTimerId = null;
    focusMode = 'study';
    focusSecondsLeft = 25 * 60;
    $('#focusStart').textContent = 'ابدأ المذاكرة';
    updateFocusUi();
  });
  updateFocusOptions();
  updateFocusUi();
}
function renderProfile(){
  data.profile=data.profile||{name:'',stage:'',school:''};
  const stored=(data.profile.name||'').trim();
  const realName=stored&&stored!=='طالب دراستي'?stored:'';
  const initial=realName?[...realName][0]:'؟';
  const avatarData=currentAvatar();
  for(const id of ['sidebarAvatar','profileAvatar','topbarAvatar'])drawAvatar(document.getElementById(id),avatarData,initial,`صورة ${realName||'مستخدم'}`);
  $('#sidebarProfileName').textContent=realName||'أضف اسمك';
  $('#sidebarProfileMeta').textContent=data.profile.stage||'أضف مرحلتك الدراسية';
  $('#profileDisplayName').textContent=realName||'أضف اسمك من تعديل البيانات';
  $('#heroGreeting').textContent=realName?'مرحبًا يا '+realName:'أهلًا بيك في دراستي';
  $('#profileIntro').textContent=data.profile.stage?`رحلتك في ${data.profile.stage} تبدأ بخطوة كل يوم.`:'خصص ملفك الدراسي لتتابع رحلتك التعليمية.';
  $('#profileStageDisplay').textContent=data.profile.stage||'لم تُحدد بعد';
  $('#profileSchoolDisplay').textContent=data.profile.school||'لم تُضف بعد';
  $('#profileSyncNote').textContent=currentUser?(avatarRecord(currentUser.id)?.pending?'الصورة محفوظة على الجهاز وفي انتظار المزامنة.':'ملفك محفوظ مع حسابك ويظهر على أجهزتك بعد تسجيل الدخول.'):cloudReady?'ملفك محفوظ على هذا الجهاز؛ سجّل الدخول لمزامنته مع أجهزتك.':'ملفك محفوظ على هذا الجهاز فقط.';
  $('#welcomeTitle').textContent=realName?`مرحبًا بك يا ${realName} في دراستي`:'مرحبًا بك في دراستي';
  const creditEl=$('#appCredit');
  if(creditEl)creditEl.textContent=APP_CREDIT;
}
function render() {
  data.subjects.forEach(subject => { subject.lessons = Array.isArray(subject.lessons) ? subject.lessons : []; });
  data.focusLog = Array.isArray(data.focusLog) ? data.focusLog : [];
  const pending = data.tasks.filter(task => !task.done).length;
  const totalMinutes = (data.sessions || []).reduce((sum, session) => sum + Number(session.duration || 0), 0);
  const pct = data.tasks.length ? Math.round(data.tasks.filter(task => task.done).length / data.tasks.length * 100) : 0;
  $('#subjectCount').textContent = data.subjects.length;
  $('#remainingCount').textContent = pending;
  $('#studyTime').innerHTML = `${totalMinutes} <em>د</em>`;
  $('#weeklyProgress').innerHTML = `${pct}<em>%</em>`;
  $('#progressValue').textContent = `${pct}%`;
  $('#progressBar').style.width = `${pct}%`;
  $('#progressCaption').textContent = pct === 100 ? 'رائع! أنجزت كل مهامك. استمر بهذا التألق! 🎉' : pct ? 'أحسنت! واصل التقدم، أنت قريب من هدفك.' : 'كل مهمة تنجزها تقرّبك من هدفك.';
  const taskList = $('#taskList'); taskList.replaceChildren();
  data.tasks.forEach(task => {
    const subject = subjectFor(task.subject);
    const row = document.createElement('div'); row.className = `task-row${task.done?' done':''}`;
    row.innerHTML = `<input class="check-task" type="checkbox" aria-label="إنجاز ${escapeHtml(task.name)}" ${task.done?'checked':''}><div class="task-copy"><button class="task-emoji" type="button" aria-label="تغيير رمز المهمة">${escapeHtml(task.emoji||'📚')}</button><strong>${escapeHtml(task.name)}</strong><small>${subject?escapeHtml(subject.name):'بدون مادة'}</small></div><span class="task-time">${escapeHtml(task.time||'')}</span><button class="delete-task" aria-label="حذف المهمة">×</button>`;
    const emojiNames={'📚':'كتاب','✏️':'كتابة','📝':'واجب','🧮':'رياضيات','🔬':'علوم','🌍':'لغة','🎓':'مذاكرة','⭐':'أخرى'};
    const emojiSelect=document.createElement('select');
    emojiSelect.className='task-emoji-select';
    emojiSelect.setAttribute('aria-label','رمز المهمة: '+task.name);
    TASK_EMOJIS.forEach(emoji=>emojiSelect.add(new Option(emoji+' '+emojiNames[emoji],emoji, false, emoji===(task.emoji||'📚'))));
    row.querySelector('.delete-task').before(emojiSelect);
    emojiSelect.addEventListener('change',()=>{task.emoji=emojiSelect.value;save();});
    row.querySelector('.task-emoji').addEventListener('click', () => { const index=TASK_EMOJIS.indexOf(task.emoji||'📚'); task.emoji=TASK_EMOJIS[(index+1)%TASK_EMOJIS.length]; save(); });
    row.querySelector('input').addEventListener('change', e => { task.done=e.target.checked; task.completedAt=task.done?new Date().toISOString():null; const key=dayKey(new Date()); data.week[key]=Math.max(0,(data.week[key]||0)+(task.done?1:-1)); save(); if(task.done)showTaskMotivation(task); });
    row.querySelector('.delete-task').addEventListener('click', () => { data.tasks=data.tasks.filter(item=>item.id!==task.id); save(); }); taskList.append(row);
  });
  $('#emptyTasks').hidden = data.tasks.length > 0;
  const schedule = $('#scheduleList'); schedule.replaceChildren();
  const sessionMinutes = value => {
    const text = String(value == null ? '' : value).trim();
    const match = text.match(/(\d{1,2}):(\d{2})\s*(ص|م|am|pm)?/i);
    if (!match) return 24 * 60;
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const suffix = String(match[3] || '').toLowerCase();
    if (suffix === 'م' || suffix === 'pm') { if (hour < 12) hour += 12; }
    else if (suffix === 'ص' || suffix === 'am') { if (hour === 12) hour = 0; }
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return 24 * 60;
    return hour * 60 + minute;
  };
  data.sessions.slice().sort((a,b)=>sessionMinutes(a.time)-sessionMinutes(b.time)).forEach(session=>{
    const subject=subjectFor(session.subject); const row=document.createElement('div'); row.className='schedule-row';
    row.innerHTML=`<span class="schedule-time">${escapeHtml(arDigits(session.time))}</span><span class="schedule-dot"></span><div class="schedule-copy"><strong>${escapeHtml(session.title)}</strong><small>${escapeHtml(arDigits(session.duration))} دقيقة${subject?' · '+escapeHtml(subject.name):''}</small></div>`; schedule.append(row);
  });
  const subjects=$('#subjectList'); subjects.replaceChildren();
  const emptySubjects=$('#emptySubjects'); if(emptySubjects) emptySubjects.hidden=data.subjects.length>0;
  data.subjects.forEach(subject=>{
    const lessons=Array.isArray(subject.lessons)?subject.lessons:[];
    const flashcards=Array.isArray(subject.flashcards)?subject.flashcards:[];
    const completed=lessons.filter(lesson=>lesson.done).length;
    const card=document.createElement('div');
    card.className='subject-card';
    card.dataset.subjectId=subject.id;
    card.innerHTML=`<span class="subject-mark" style="background:${escapeHtml(subject.color)}">${escapeHtml(subject.icon)}</span><div class="subject-copy"><strong>${escapeHtml(subject.name)}</strong><small>${escapeHtml(subject.detail||'مادة دراسية')}</small><small class="subject-lesson-count">الدروس: ${completed}/${lessons.length}</small></div><button class="subject-cards" type="button">بطاقات (${flashcards.length})</button><button class="subject-lessons" type="button">الدروس</button><button class="subject-remove" aria-label="حذف ${escapeHtml(subject.name)}">×</button>`;
    card.querySelector('.subject-cards').addEventListener('click',()=>openFlashcards(subject.id));
    card.querySelector('.subject-lessons').addEventListener('click',()=>openLessonManager(subject.id));
    card.querySelector('.subject-remove').addEventListener('click',()=>{data.subjects=data.subjects.filter(s=>s.id!==subject.id);data.tasks.forEach(t=>{if(t.subject===subject.id)t.subject='';});data.sessions.forEach(s=>{if(s.subject===subject.id)s.subject='';});save();});
    subjects.append(card);
  });
  const currentMonday = new Date(); currentMonday.setDate(currentMonday.getDate()-((currentMonday.getDay()+6)%7));
  const dayNames=['ن','ث','ر','خ','ج','س','ح']; const week=$('#weekDays'); week.replaceChildren();
  dayNames.forEach((name,index)=>{const date=new Date(currentMonday);date.setDate(currentMonday.getDate()+index);const el=document.createElement('div');el.className=`week-day${date.toDateString()===new Date().toDateString()?' today':''}`;el.innerHTML=`${name}<i>${arDigits(data.week[dayKey(date)]||0)}</i>`;week.append(el);});
  const today=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date()); $('#todayLabel').textContent=today;
  updateFocusOptions();
  updateFocusUi();
  renderProfile();
}

const dialog=$('#formDialog'); let mode='task';
const taskEmojiLabel=document.createElement('label');
taskEmojiLabel.id='taskEmojiLabel';
taskEmojiLabel.textContent='اختار رمز المهمة';
const taskEmojiSelect=document.createElement('select');
taskEmojiSelect.id='taskEmojiSelect';
[['📚','كتاب'],['✏️','قلم'],['📝','واجب'],['🧮','رياضيات'],['🔬','علوم'],['🌍','لغة'],['🎓','مذاكرة'],['⭐','أخرى']].forEach(([emoji,name])=>taskEmojiSelect.add(new Option(`${emoji} ${name}`,emoji)));
taskEmojiLabel.append(taskEmojiSelect);
$('#entryForm').insertBefore(taskEmojiLabel,$('#detailLabel'));
function openForm(nextMode){mode=nextMode;$('#entryForm').reset();$('#entryTime').value='16:00';$('#entryDuration').value=30;
  const labels={task:['مهمة جديدة','أضف مهمة','اسم المهمة','المادة'],subject:['مادة جديدة','أضف مادة','اسم المادة','وصف قصير'],session:['جلسة جديدة','أضف جلسة دراسة','عنوان الجلسة','المادة']};
  const copy=labels[mode]; $('#formEyebrow').textContent=copy[0];$('#formTitle').textContent=copy[1];$('#nameLabel').firstChild.textContent=copy[2];$('#detailLabel').firstChild.textContent=copy[3];
  taskEmojiLabel.hidden=mode!=='task';taskEmojiSelect.value='📚';
  $('#detailLabel').hidden=mode==='subject';$('#timeLabel').hidden=mode!=='session';$('#durationLabel').hidden=mode!=='session';
  const select=$('#entrySubject');select.replaceChildren();const empty=new Option('اختر مادة (اختياري)','');select.add(empty);data.subjects.forEach(s=>select.add(new Option(s.name,s.id)));
  dialog.showModal();$('#entryName').focus();
}
$('#entryForm').addEventListener('submit',event=>{event.preventDefault();const name=$('#entryName').value.trim();if(!name)return;
  if(mode==='task') data.tasks.push({id:makeId(),name,subject:$('#entrySubject').value,time:'',done:false,emoji:taskEmojiSelect.value||'📚',createdAt:new Date().toISOString()});
  if(mode==='subject') data.subjects.push({id:makeId(),name,icon:'✦',color:['#eee8f7','#f9eee1','#e7f1eb','#e8eef7'][data.subjects.length%4],detail:'مادة دراسية'});
  if(mode==='session'){const raw=$('#entryTime').value;const [h,m]=raw.split(':').map(Number);const suffix=h>=12?'م':'ص';const hour=((h+11)%12)+1;data.sessions.push({id:makeId(),name,time:`${String(hour).padStart(2,'0')}:${String(m).padStart(2,'0')} ${suffix}`,title:name,duration:$('#entryDuration').value,subject:$('#entrySubject').value});}
  dialog.close();save();showToast('تمت الإضافة بنجاح ✨');
});
$('#addTask').addEventListener('click',()=>openForm('task'));$('#quickAdd').addEventListener('click',()=>openForm('task'));$('#addSubject').addEventListener('click',()=>openForm('subject'));$('#addSession').addEventListener('click',()=>openForm('session'));
$('#navQuickAdd').addEventListener('click',()=>openForm('task'));
document.querySelectorAll('[data-view]').forEach(link=>link.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(item=>item.classList.toggle('active',item.dataset.view===link.dataset.view));}));
let toastTimer;function showToast(message){const toast=$('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);}

function setAuthMessage(message, isError=false){const el=$('#authMessage');el.textContent=message;el.classList.toggle('error',isError);}
function authErrorInArabic(error, action){
  const code=typeof error?.code==='string'?error.code:'';
  const detail=typeof error?.message==='string'?error.message.toLowerCase():'';
  if(code==='invalid_credentials'||detail.includes('invalid login credentials'))return 'الإيميل أو كلمة السر مش صحيحين. اتأكد إنك بتستخدم كلمة سر حساب دراستي.';
  if(['email_exists','user_already_exists'].includes(code)||detail.includes('already registered'))return 'الإيميل ده له حساب في دراستي. اضغط «تسجيل الدخول» بدل «إنشاء حساب».';
  if(code==='email_not_confirmed'||detail.includes('email not confirmed'))return 'فعّل حسابك من رسالة التأكيد، وبعدها سجّل الدخول.';
  if(code==='email_address_invalid'||detail.includes('invalid email'))return 'راجع الإيميل واكتبه بالشكل الصحيح.';
  if(code==='weak_password'||error?.name==='AuthWeakPasswordError'||detail.includes('password should be'))return 'اختار كلمة سر أقوى، فيها ٦ أحرف على الأقل.';
  if(code==='signup_disabled')return 'إنشاء الحسابات مش متاح دلوقتي. لو عندك حساب، سجّل الدخول.';
  if(code==='email_address_not_authorized')return 'مش قادرين نبعت رسالة التأكيد للإيميل ده دلوقتي.';
  if(code.startsWith('over_')||error?.status===429)return 'محاولات كتير في وقت قصير. استنى شوية وجرّب تاني.';
  if(code==='request_timeout'||error?.name==='AuthRetryableFetchError'||error?.status>=500)return 'تعذّر الاتصال بخدمة الحسابات. اتأكد من النت وجرّب تاني.';
  if(action==='signup')return 'مقدرناش ننشئ الحساب. راجع البيانات وجرّب تاني.';
  if(action==='resend')return 'مقدرناش نطلب رسالة تأكيد جديدة. جرّب تاني بعد شوية.';
  return 'مقدرناش نسجّل الدخول. راجع الإيميل وكلمة السر وجرّب تاني.';
}
function updateAccountUi(){
  try{window.dispatchEvent(new CustomEvent('derasaty-account',{detail:{userId:currentUser?currentUser.id:null}}));}catch{}
  $('#accountButtonText').textContent=currentUser ? (currentUser.email || 'حسابي') : 'تسجيل الدخول والمزامنة';
  $('#signOutButton').hidden=!currentUser;
  renderProfile();
  $('#syncStatus').textContent=isOffline() ? OFFLINE_NOTE : !cloudReady ? 'المزامنة تحتاج إعداد Supabase مرة واحدة.' : currentUser ? 'الحساب متصل. تتم مزامنة التغييرات تلقائيًا.' : 'سجّل الدخول بنفس الحساب على أجهزتك لمزامنة بياناتك.';
}
async function loadCloudData(){
  if(!cloud||!currentUser)return;
  if(isOffline()){$('#syncStatus').textContent=OFFLINE_NOTE;return;}
  const accountId=currentUser.id;
  void hydrateAvatar(accountId);
  $('#syncStatus').textContent='جارٍ تحميل بيانات حسابك…';
  try{
    const {data:row,error}=await cloud.from('user_data').select('data').eq('user_id',accountId).maybeSingle();
    if(currentUser?.id!==accountId)return;
    if(error){$('#syncStatus').textContent='تعذّر تحميل المزامنة. راجع إعداد قاعدة البيانات.';return;}
    if(row?.data){avatarLegacyCloud={userId:accountId,image:row.data.profile?.avatarData};data={...cloneData(seed),...row.data};localStorage.setItem(STORAGE_KEY,JSON.stringify(data));render();$('#syncStatus').textContent='تم تحميل بياناتك ومزامنتها.';}
    else { data.profile=cloneData(seed.profile); render(); await syncNow(); }
  }catch{$('#syncStatus').textContent=OFFLINE_NOTE;}
}
function scheduleCloudSave(){if(!cloud||!currentUser)return;clearTimeout(cloudTimer);cloudTimer=setTimeout(syncNow,650);}
async function syncNow(){
  if(!cloud||!currentUser)return;
  if(isOffline()){$('#syncStatus').textContent=OFFLINE_NOTE;return;}
  $('#syncStatus').textContent='جارٍ حفظ التغييرات…';
  try{
    const {error}=await cloud.from('user_data').upsert({user_id:currentUser.id,data,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    $('#syncStatus').textContent=error?'تعذّر الحفظ على السحابة. بياناتك محفوظة على هذا الجهاز.':'تمت المزامنة الآن.';
  }catch{$('#syncStatus').textContent='تعذّر الحفظ على السحابة. بياناتك محفوظة على هذا الجهاز.';}
}
async function initializeAccount(){
  updateAccountUi();
  if(!cloud){
    window.addEventListener('derasaty-supabase-ready',()=>{if(initializeCloudClient())initializeAccount();},{once:true});
    return;
  }
  try{
    const {data:sessionData}=await cloud.auth.getSession();
    currentUser=sessionData.session?.user||null;
  }catch{currentUser=null;}
  updateAccountUi();
  if(currentUser){
    if(recoveryAccountId===currentUser.id)openPasswordRecovery(currentUser.id);
    else if(recoveryAccountId)setRecoveryAccount('');
    loadCloudData();
  }else if(initialRecoveryError||initialRecoveryIntent){
    if(!$('#accountDialog').open)$('#accountDialog').showModal();
    setAuthMessage('اللينك منتهي أو مش صالح. اطلب لينك جديد من «نسيت كلمة السر؟».',true);
  }
  cloud.auth.onAuthStateChange((event,session)=>{
    const nextUser=session?.user||null;
    if(nextUser?.id!==currentUser?.id){currentUser=nextUser;avatarLegacyCloud=null;clearTimeout(cloudTimer);updateAccountUi();if(currentUser)setTimeout(()=>{if(currentUser?.id===nextUser.id)loadCloudData();},0);}
  });
}
function openProfileDialog(){
  data.profile=data.profile||{name:'',stage:'',school:''};
  $('#profileNameInput').value=(data.profile.name||'')==='طالب دراستي'?'':(data.profile.name||'');
  $('#profileStageInput').value=data.profile.stage||'';
  $('#profileSchoolInput').value=data.profile.school||'';
  $('#profileImageInput').value='';
  $('#avatarFileHint').textContent=currentAvatar()?'الصورة الحالية':'اختر صورة من جهازك';
  pendingAvatarData=undefined;++avatarDecodeRevision;
  $('#saveProfileButton').disabled=false;
  showProfileImagePreview(currentAvatar());
  $('#profileDialog').showModal();
}
let pendingAvatarData;
let avatarDecodeRevision=0;
function showProfileImagePreview(imageData){
  const name=$('#profileNameInput').value.trim();
  drawAvatar($('#profileImagePreview'),imageData,name?[...name][0]:'؟','معاينة صورة الملف الشخصي');
}
async function resizeAvatarImage(file){
  let image;
  if('createImageBitmap'in window) image=await createImageBitmap(file);
  else image=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('read'));reader.onload=()=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('image'));img.src=reader.result;};reader.readAsDataURL(file);});
  const width=image.width||image.naturalWidth,height=image.height||image.naturalHeight;
  const scale=Math.min(256/width,256/height),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
  const context=canvas.getContext('2d');if(!context)throw new Error('canvas');
  context.drawImage(image,0,0,canvas.width,canvas.height);image.close?.();
  return canvas.toDataURL('image/jpeg',.78);
}
$('#profileImageInput').addEventListener('change',async event=>{
  const file=event.target.files?.[0];
  if(!file)return;
  if(!file.type.startsWith('image/')){showToast('اختر ملف صورة');event.target.value='';return;}
  const revision=++avatarDecodeRevision;
  const button=$('#saveProfileButton');
  button.disabled=true;$('#avatarFileHint').textContent='بنجهّز الصورة…';
  try{
    const prepared=await resizeAvatarImage(file);
    if(revision!==avatarDecodeRevision||!$('#profileDialog').open)return;
    if(!avatarDataValue(prepared))throw new Error('invalid image');
    pendingAvatarData=prepared;
    showProfileImagePreview(pendingAvatarData);
    $('#avatarFileHint').textContent='اضغط حفظ الملف عشان الصورة تفضل محفوظة.';
  }catch{
    if(revision===avatarDecodeRevision){$('#avatarFileHint').textContent='مقدرناش نفتح الصورة. جرّب JPG أو PNG.';event.target.value='';}
  }finally{if(revision===avatarDecodeRevision)button.disabled=false;}
});
$('#profileDialog').addEventListener('close',()=>{++avatarDecodeRevision;$('#saveProfileButton').disabled=false;});
$('#removeProfileImage').addEventListener('click',()=>{++avatarDecodeRevision;$('#saveProfileButton').disabled=false;pendingAvatarData='';$('#profileImageInput').value='';$('#avatarFileHint').textContent='ستظهر الحروف الأولى من اسمك';showProfileImagePreview('');});
$('#profileButton').addEventListener('click',openProfileDialog);
$('#closeWelcome').addEventListener('click',()=>$('#welcomeDialog').close());
$('#editProfileButton').addEventListener('click',openProfileDialog);
$('#cancelProfileButton').addEventListener('click',()=>$('#profileDialog').close());
$('#profileForm').addEventListener('submit',event=>{
  event.preventDefault();
  if($('#saveProfileButton').disabled||event.submitter?.value==='cancel'){
    if(event.submitter?.value==='cancel')$('#profileDialog').close();
    return;
  }
  const avatar=pendingAvatarData;
  data.profile={...(data.profile||{}),name:$('#profileNameInput').value.trim(),stage:$('#profileStageInput').value.trim(),school:$('#profileSchoolInput').value.trim()};
  if(avatar!==undefined)setAvatar(avatar);
  $('#profileDialog').close();
  try{save();}catch{render();if(avatar===undefined)showToast('مقدرناش نحفظ الملف على الجهاز.');return;}
  if(avatar===undefined)showToast('تم حفظ ملفك الشخصي ✨');
});
$('#accountButton').addEventListener('click',()=>{$('#accountDialog').showModal();setAuthMessage('');});
async function accountAction(kind){
  if(!cloud){setAuthMessage('إعداد قاعدة المزامنة لم يكتمل بعد. اتبع خطوات ملف الإعداد المرفق.',true);return;}
  if(isOffline()){setAuthMessage('تسجيل الدخول والمزامنة محتاجين نت. التطبيق شغال عادي وبياناتك على جهازك، جرّب لما الشبكة ترجع.',true);return;}
  const email=$('#accountEmail').value.trim().toLowerCase(),password=$('#accountPassword').value;
  if(!email||!$('#accountEmail').validity.valid||password.length<6){setAuthMessage('اكتب إيميل صحيح وكلمة سر من ٦ أحرف على الأقل.',true);return;}
  if($('#signInButton').disabled)return;
  $('#signInButton').disabled=true;
  $('#signUpButton').disabled=true;
  setAuthMessage(kind==='signup'?'جارٍ إنشاء الحساب…':'جارٍ تسجيل الدخول…');
  const redirectUrl=new URL('./',window.location.href).href;
  let result;
  try{
    result=kind==='signup'?await cloud.auth.signUp({email,password,options:{emailRedirectTo:redirectUrl}}):await cloud.auth.signInWithPassword({email,password});
  }catch(error){setAuthMessage(authErrorInArabic(error,kind),true);return;}
  finally{$('#signInButton').disabled=false;$('#signUpButton').disabled=false;}
  if(result.error){setAuthMessage(authErrorInArabic(result.error,kind),true);return;}
  if(kind==='signup'&&!result.data.session){setAuthMessage('تم إنشاء الحساب. افتح رسالة التأكيد التي وصلتك إلى بريدك، ثم سجّل الدخول.');return;}
  setAuthMessage('تم تسجيل الدخول. جارٍ مزامنة بياناتك…');
}
function openPasswordRecovery(userId){
  if(!userId||userId!==recoveryAccountId)return;
  const dialog=$('#passwordRecoveryDialog');
  if(!dialog||dialog.open)return;
  $('#passwordRecoveryStatus').textContent='';
  if($('#welcomeDialog')?.open)$('#welcomeDialog').close();
  if($('#accountDialog')?.open)$('#accountDialog').close();
  dialog.showModal();
}
$('#passwordRecoveryDialog').addEventListener('close',()=>{
  $('#passwordRecoveryForm').reset();
  setRecoveryAccount('');
});
$('#passwordRecoveryForm').addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.currentTarget,submit=$('#saveRecoveryPassword'),status=$('#passwordRecoveryStatus');
  if(submit.disabled)return;
  const password=form.elements.newPassword.value,again=form.elements.confirmPassword.value;
  if(password.length<8){status.textContent='اختار كلمة سر من ٨ أحرف على الأقل.';return;}
  if(password!==again){status.textContent='كلمتين السر مش زي بعض. اكتبهم تاني.';return;}
  if(navigator.onLine===false){status.textContent='اتأكد إن النت شغال وجرّب تاني.';return;}
  if(!cloud||!recoveryAccountId){status.textContent='اللينك منتهي. اطلب لينك جديد.';return;}
  submit.disabled=true;status.textContent='جاري حفظ كلمة السر…';
  const expected=recoveryAccountId;
  try{
    const current=await cloud.auth.getUser();
    if(current.error||current.data?.user?.id!==expected||recoveryAccountId!==expected){
      status.textContent='اللينك منتهي أو اتفتح على حساب تاني. اطلب لينك جديد.';return;
    }
    const result=await cloud.auth.updateUser({password});
    if(result.error){
      status.textContent=result.error.code==='same_password'?'اختار كلمة سر مختلفة عن القديمة.':
        result.error.code==='weak_password'?'اختار كلمة سر أقوى.':
        'مقدرناش نغيّر كلمة السر. اتأكد من النت أو اطلب لينك جديد.';
      return;
    }
    form.reset();setRecoveryAccount('');$('#passwordRecoveryDialog').close();
    if(!$('#accountDialog').open)$('#accountDialog').showModal();
    setAuthMessage('كلمة السر اتغيّرت. تقدر تستخدمها لما تسجّل الدخول تاني.');
  }catch{status.textContent='مقدرناش نحفظ كلمة السر دلوقتي. جرّب تاني بعد شوية.';}
  finally{submit.disabled=false;}
});
$('#forgotAppPassword').addEventListener('click',async event=>{
  const button=event.currentTarget,field=$('#accountEmail');
  if(button.disabled)return;
  const email=field.value.trim().toLowerCase();
  if(!email||!field.validity.valid){setAuthMessage('اكتب الإيميل اللي سجلت بيه في دراستي الأول.',true);field.focus();return;}
  if(!cloud||isOffline()){setAuthMessage('استعادة كلمة السر محتاجة اتصال بالنت.',true);return;}
  button.disabled=true;setAuthMessage('بنطلب لينك استعادة كلمة السر…');
  try{
    const result=await cloud.auth.resetPasswordForEmail(email,{redirectTo:new URL('./',location.href).href});
    if(result.error){
      if(result.error.code==='email_address_not_authorized')setAuthMessage('خدمة البريد مش قادرة تبعت لينك للإيميل ده دلوقتي.',true);
      else if(result.error.status===429)setAuthMessage('استنى شوية قبل ما تطلب لينك تاني.',true);
      else setAuthMessage('مقدرناش نطلب لينك جديد دلوقتي. جرّب تاني بعد شوية.',true);
      return;
    }
    setAuthMessage('لو الإيميل مرتبط بحساب، دور على لينك استعادة كلمة السر في الوارد أو الرسائل غير المرغوب فيها.');
  }catch{setAuthMessage('تعذّر الاتصال بخدمة البريد. جرّب تاني بعد شوية.',true);}
  finally{button.disabled=false;}
});
$('#signInButton').addEventListener('click',()=>accountAction('signin'));
$('#signUpButton').addEventListener('click',()=>accountAction('signup'));
const resendButton=document.createElement('button');
resendButton.type='button';
resendButton.className='text-button';
resendButton.textContent='إعادة إرسال رسالة التأكيد';
resendButton.addEventListener('click',async()=>{
  if(!cloud){setAuthMessage('إعداد قاعدة المزامنة لم يكتمل بعد.',true);return;}
  const email=$('#accountEmail').value.trim();
  if(!email){setAuthMessage('اكتب بريدك الإلكتروني أولًا.',true);return;}
  if(isOffline()){setAuthMessage('إعادة إرسال الرسالة محتاجة نت.',true);return;}
  setAuthMessage('جارٍ إرسال رسالة التأكيد…');
  const redirectUrl=new URL('./',window.location.href).href;
  let error;
  try{({error}=await cloud.auth.resend({type:'signup',email,options:{emailRedirectTo:redirectUrl}}));}
  catch{setAuthMessage('تعذّر الوصول للسيرفر. اتأكد من النت وجرّب تاني.',true);return;}
  if(error){setAuthMessage(authErrorInArabic(error,'resend'),true);return;}
  setAuthMessage('لو حسابك مستني تأكيد، دور على الرسالة في الوارد أو الرسائل غير المرغوب فيها.');
});
$('#signUpButton').parentElement.after(resendButton);
$('#signOutButton').addEventListener('click',async()=>{if(cloud){try{await cloud.auth.signOut();}catch{}currentUser=null;updateAccountUi();setAuthMessage('تم تسجيل الخروج. بيانات هذا الجهاز باقية محفوظة محليًا.');}});

function parseSessionTime(value){const match=String(value||'').match(/^(\d{1,2}):(\d{2})\s*(ص|م)?$/);if(!match)return null;let hour=Number(match[1])%12;if(match[3]==='م')hour+=12;return {hour,minute:Number(match[2])};}
const notificationWorkerReady=('serviceWorker'in navigator)?navigator.serviceWorker.register('./service-worker.js').then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null);
function checkStudyReminders(){
  if(localStorage.getItem(REMINDER_KEY)!=='true'||Notification.permission!=='granted')return;
  const now=new Date(),today=dayKey(now);
  for(const session of data.sessions){const time=parseSessionTime(session.time);if(!time||time.hour!==now.getHours()||time.minute!==now.getMinutes())continue;
    const token=`${today}:${session.id}`;if(localStorage.getItem(LAST_REMINDER_KEY)===token)continue;
    localStorage.setItem(LAST_REMINDER_KEY,token);
    notificationWorkerReady.then(registration=>{if(registration)registration.showNotification('موعد المذاكرة — دراستي',{body:session.title,icon:'./darasty-192.png',badge:'./darasty-192.png',tag:token});else if('Notification'in window)new Notification('موعد المذاكرة — دراستي',{body:session.title,icon:'./darasty-192.png'});});
  }
}
$('#reminderButton').addEventListener('click',async()=>{
  if(!('Notification'in window)){showToast('المتصفح لا يدعم تنبيهات المواقع');return;}
  if(localStorage.getItem(REMINDER_KEY)==='true'){localStorage.setItem(REMINDER_KEY,'false');$('#reminderButton').innerHTML='<span>تفعيل التنبيهات</span>';showToast('تم إيقاف التنبيهات');return;}
  const permission=await Notification.requestPermission();
  if(permission==='granted'){localStorage.setItem(REMINDER_KEY,'true');$('#reminderButton').innerHTML='<span>إيقاف التنبيهات</span>';showToast('ستصلك التنبيهات أثناء فتح الموقع');checkStudyReminders();}
  else showToast('اسمح بالإشعارات من إعدادات المتصفح');
});
if(localStorage.getItem(REMINDER_KEY)==='true'&&'Notification'in window&&Notification.permission==='granted')$('#reminderButton').innerHTML='<span>إيقاف التنبيهات</span>';
setInterval(checkStudyReminders,30000);
window.addEventListener('derasaty-connection',()=>updateAccountUi());
window.addEventListener('online',()=>{if(currentUser)void hydrateAvatar(currentUser.id);});
window.addEventListener('focus',()=>{if(currentUser&&avatarRecord(currentUser.id)?.pending)void flushAvatar(currentUser.id);});
ensureFeatureUi();
initializeAccount();
render();
chooseHeroScene();
if(!initialRecoveryIntent&&!initialRecoveryError&&!recoveryAccountId)$('#welcomeDialog').showModal();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chooseHeroScene();});
window.derasatyCloud={get client(){return cloud;},get user(){return currentUser;}};
