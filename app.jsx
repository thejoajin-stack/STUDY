import React, { useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, enableIndexedDbPersistence } from 'firebase/firestore';
import { Users, Calendar, MessageSquare, X, Star, User, UserCheck, UserCog, UserPlus, UserSearch, UserSquare, MapPin, Clock } from 'lucide-react';

const firebaseConfig = {
  apiKey: "AIzaSyAm-gJjX-rHwjYLPNV83MTIloS5fC2FLus",
  authDomain: "study-80d46.firebaseapp.com",
  projectId: "study-80d46",
  storageBucket: "study-80d46.appspot.com",
  messagingSenderId: "770453775073",
  appId: "1:770453775073:web:715d2a6e9a8f4b01e389d0"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

try {
  enableIndexedDbPersistence(db).catch((err) => console.log("오프라인 모드 설정 완료"));
} catch (e) { console.error(e); }

const MEMBER_ICONS = [User, UserCheck, UserCog, UserPlus, UserSearch, UserSquare];
const MEMBER_COLORS = ['border-red-400', 'border-orange-400', 'border-yellow-400', 'border-green-400', 'border-blue-400', 'border-purple-400'];

const INITIAL_DATA = {
  members: Array(6).fill(0).map((_, i) => ({ 
    id: i + 1, 
    name: ['김도희', '박현철', '배효영', '윤은희', '조아진', '최지민'][i], 
    topic: '', 
    vacationGoal: '', 
    goals: Array(10).fill({text: '', completed: false}) 
  })),
  sessions: Array(10).fill(0).map((_, i) => {
    const startDate = new Date('2026-06-29');
    startDate.setDate(startDate.getDate() + (i * 7));
    return { id: i, date: `${startDate.getMonth()+1}월 ${startDate.getDate()}일`, location: '', time: '', attendees: [] };
  }),
  posts: []
};

export default function App() {
  const [data, setData] = useState(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [newPost, setNewPost] = useState({ author: '', content: '' });

  useEffect(() => {
    const docRef = doc(db, "study", "mainData");
    const unsub = onSnapshot(docRef, (docSnap) => { if (docSnap.exists()) setData(docSnap.data()); });
    return () => unsub();
  }, []);

  const updateData = async (newData) => { 
    setData(newData); 
    try { await setDoc(doc(db, "study", "mainData"), newData); } catch (e) { console.error("데이터 저장 실패:", e); }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-['Gowun_Dodum'] text-gray-800">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Gowun+Dodum&display=swap');`}</style>
      
      <nav className="bg-white/70 backdrop-blur-lg border-b p-4 flex justify-around sticky top-0 z-40">
        {[ {id: 'dashboard', label: '대시보드', icon: Users}, {id: 'schedule', label: '일정', icon: Calendar}, {id: 'board', label: '게시판', icon: MessageSquare} ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center gap-1 ${activeTab === tab.id ? 'text-indigo-600' : 'text-gray-400'}`}>
            <tab.icon size={24} /> <span className="text-xs">{tab.label}</span>
          </button>
        ))}
      </nav>

      <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.members.map((m, i) => {
              const Icon = MEMBER_ICONS[i % MEMBER_ICONS.length];
              return (
                <div key={m.id} className={`bg-white p-6 rounded-3xl border-2 ${MEMBER_COLORS[i % MEMBER_COLORS.length]} shadow-sm`}>
                  <div className="flex items-center gap-3 mb-4"><Icon size={24} className="text-indigo-600" /> <h3 className="font-bold text-lg">{m.name}</h3></div>
                  <input className="w-full mb-2 p-3 rounded-2xl bg-gray-50 border-none text-sm" placeholder="연구 주제" value={m.topic} onChange={(e) => updateData({...data, members: data.members.map(mem => mem.id === m.id ? {...mem, topic: e.target.value} : mem)})} />
                  <input className="w-full mb-4 p-3 rounded-2xl bg-gray-50 border-none text-sm" placeholder="방학 목표" value={m.vacationGoal} onChange={(e) => updateData({...data, members: data.members.map(mem => mem.id === m.id ? {...mem, vacationGoal: e.target.value} : mem)})} />
                  {/* 클릭 이벤트를 명확히 분리 */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedMemberId(m.id); }} 
                    className="w-full bg-indigo-600 text-white p-3 rounded-2xl text-sm font-bold hover:bg-indigo-700 transition-colors"
                  >
                    목표 히스토리 확인
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* 일정 및 게시판 탭 코드는 이전과 동일하게 유지 */}
        {activeTab === 'schedule' && (
          <div className="space-y-4">
            {data.sessions.map((s, i) => (
              <div key={s.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <p className="font-bold text-indigo-600 mb-2">{i+1}회차 ({s.date})</p>
                <div className="flex gap-2 mb-3">
                  <div className="flex-1 flex items-center bg-gray-50 rounded-xl px-3"><MapPin size={16} className="text-gray-400 mr-2"/><input className="w-full bg-transparent p-2 text-sm" placeholder="장소" value={s.location} onChange={(e) => updateData({...data, sessions: data.sessions.map(ses => ses.id === s.id ? {...ses, location: e.target.value} : ses)})} /></div>
                  <div className="w-24 flex items-center bg-gray-50 rounded-xl px-3"><Clock size={16} className="text-gray-400 mr-2"/><input className="w-full bg-transparent p-2 text-sm" placeholder="시간" value={s.time} onChange={(e) => updateData({...data, sessions: data.sessions.map(ses => ses.id === s.id ? {...ses, time: e.target.value} : ses)})} /></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.members.map(m => (
                    <button key={m.id} onClick={() => updateData({...data, sessions: data.sessions.map(ses => ses.id === s.id ? {...ses, attendees: ses.attendees.includes(m.id) ? ses.attendees.filter(id => id !== m.id) : [...ses.attendees, m.id]} : ses)})} className={`px-3 py-1 rounded-full text-xs font-bold ${s.attendees.includes(m.id) ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>{m.name}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'board' && (
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-2">
              <input className="w-full p-3 rounded-2xl bg-gray-50 text-sm" placeholder="작성자" value={newPost.author} onChange={(e) => setNewPost({...newPost, author: e.target.value})} />
              <textarea className="w-full p-3 rounded-2xl bg-gray-50 text-sm" placeholder="내용" value={newPost.content} onChange={(e) => setNewPost({...newPost, content: e.target.value})} />
              <button onClick={() => { updateData({...data, posts: [{...newPost, id: Date.now(), time: new Date().toLocaleTimeString()}, ...data.posts]}); setNewPost({author:'', content:''}) }} className="w-full bg-indigo-600 text-white p-3 rounded-2xl text-sm font-bold">등록</button>
            </div>
            {data.posts.map(p => (
              <div key={p.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <p className="text-[10px] text-gray-400">{p.time}</p>
                <p className="font-bold text-sm text-indigo-600">{p.author}</p>
                <p className="text-sm mt-1">{p.content}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="p-6 text-center text-gray-500 text-sm border-t bg-white/50">
        ©더조아진 All Rights Reserved.
      </footer>

      {/* 모달 창 호출 */}
      {selectedMemberId && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between mb-6">
                <h2 className="font-bold text-xl">목표 히스토리</h2>
                <button onClick={() => setSelectedMemberId(null)} className="p-2 hover:bg-gray-100 rounded-full"><X /></button>
            </div>
            {data.members.find(m => m.id === selectedMemberId)?.goals?.map((g, i) => (
              <div key={i} className="flex gap-3 mb-3 items-center">
                <span className="text-xs font-bold w-10 text-gray-500">{i+1}주</span>
                <input className="flex-1 border-none bg-gray-50 p-3 rounded-xl text-sm" value={g.text} onChange={(e) => updateData({...data, members: data.members.map(m => m.id === selectedMemberId ? {...m, goals: m.goals.map((goal, idx) => idx === i ? {...goal, text: e.target.value} : goal)} : m)})} />
                <button onClick={() => updateData({...data, members: data.members.map(m => m.id === selectedMemberId ? {...m, goals: m.goals.map((goal, idx) => idx === i ? {...goal, completed: !goal.completed} : goal)} : m)})}>
                  <Star fill={g.completed ? "#EAB308" : "none"} className={g.completed ? "text-yellow-500" : "text-gray-300"} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}