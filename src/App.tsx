import React, { useState, useEffect, useRef } from 'react';
import { 
  Palette, 
  Coins, 
  Zap, 
  CheckCircle2, 
  Trophy, 
  User, 
  Sparkles, 
  Flame, 
  ArrowUpCircle, 
  ShieldCheck, 
  Share2, 
  Gift, 
  Lock, 
  Check,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface Artwork {
  id: string;
  name: string;
  artist: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  image: string;
  multiplier: number;
  cost: number;
  unlocked: boolean;
}

interface Task {
  id: string;
  title: string;
  reward: number;
  completed: boolean;
  type: string;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  amount: number;
}

export default function App() {
  // Telegram WebApp setup
  const [tgUser, setTgUser] = useState<TelegramUser | null>(null);
  const [activeTab, setActiveTab] = useState<'tap' | 'gallery' | 'quests' | 'leaderboard' | 'profile'>('tap');
  
  // Game State
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem('artdrop_balance');
    return saved ? Number(saved) : 1250;
  });
  
  const [energy, setEnergy] = useState<number>(() => {
    const saved = localStorage.getItem('artdrop_energy');
    return saved ? Number(saved) : 1000;
  });
  
  const maxEnergy = 1000;
  const [tapPower, setTapPower] = useState<number>(() => {
    const saved = localStorage.getItem('artdrop_tappower');
    return saved ? Number(saved) : 1;
  });
  
  const [energyRechargeRate, setEnergyRechargeRate] = useState<number>(1);
  const [totalEarned, setTotalEarned] = useState<number>(() => {
    const saved = localStorage.getItem('artdrop_total');
    return saved ? Number(saved) : 1250;
  });
  
  const [level, setLevel] = useState<number>(() => {
    const saved = localStorage.getItem('artdrop_level');
    return saved ? Number(saved) : 1;
  });

  // Floating text feedback on tap
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const nextId = useRef(0);

  // Artworks Gallery
  const [artworks, setArtworks] = useState<Artwork[]>(() => {
    const saved = localStorage.getItem('artdrop_artworks');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* fallback */ }
    }
    return [
      { id: '1', name: 'Neon Mona Lisa', artist: 'Lucretia', rarity: 'Common', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80', multiplier: 1, cost: 0, unlocked: true },
      { id: '2', name: 'Cyberpunk Sunset', artist: 'NeoArt', rarity: 'Rare', image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80', multiplier: 3, cost: 5000, unlocked: false },
      { id: '3', name: 'Abstract Genesis', artist: 'Aria V.', rarity: 'Epic', image: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80', multiplier: 8, cost: 25000, unlocked: false },
      { id: '4', name: 'Ethereal Void', artist: 'Satoshi A.', rarity: 'Legendary', image: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=600&q=80', multiplier: 20, cost: 100000, unlocked: false },
    ];
  });

  // Quests
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('artdrop_tasks');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* fallback */ }
    }
    return [
      { id: 't1', title: 'Join Official ArtDrop Channel', reward: 1000, completed: false, type: 'telegram' },
      { id: 't2', title: 'Invite 3 Friends to Mini App', reward: 2500, completed: false, type: 'invite' },
      { id: 't3', title: 'Daily Art Appreciation Check-in', reward: 500, completed: false, type: 'daily' },
      { id: 't4', title: 'Connect Telegram Wallet', reward: 1500, completed: false, type: 'wallet' },
    ];
  });

  // Init Telegram WebApp
  useEffect(() => {
    if (window.Telegram && window.Telegram.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
        setTgUser(tg.initDataUnsafe.user);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('artdrop_balance', balance.toString());
    localStorage.setItem('artdrop_energy', energy.toString());
    localStorage.setItem('artdrop_tappower', tapPower.toString());
    localStorage.setItem('artdrop_total', totalEarned.toString());
    localStorage.setItem('artdrop_level', level.toString());
    localStorage.setItem('artdrop_artworks', JSON.stringify(artworks));
    localStorage.setItem('artdrop_tasks', JSON.stringify(tasks));
  }, [balance, energy, tapPower, totalEarned, level, artworks, tasks]);

  // Energy regeneration loop
  useEffect(() => {
    const timer = setInterval(() => {
      setEnergy(prev => Math.min(maxEnergy, prev + energyRechargeRate));
    }, 1000);
    return () => clearInterval(timer);
  }, [energyRechargeRate]);

  // Haptic feedback helper
  const triggerHaptic = (style: 'light' | 'medium' | 'heavy' = 'light') => {
    if (window.Telegram?.WebApp?.HapticFeedback) {
      try {
        window.Telegram.WebApp.HapticFeedback.impactOccurred(style);
      } catch {
        // fallback if not supported
      }
    }
  };

  // Tap handler
  const handleTap = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (energy < tapPower) {
      triggerHaptic('heavy');
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    triggerHaptic('medium');

    const earned = tapPower * artworks.filter(a => a.unlocked).reduce((acc, a) => acc + a.multiplier, 0);
    
    setBalance(b => b + earned);
    setTotalEarned(t => t + t + earned > 1000000 ? t + earned : t + earned);
    setEnergy(en => Math.max(0, en - tapPower));

    // Add floating text
    const newId = nextId.current++;
    setFloatingTexts(prev => [...prev.slice(-10), { id: newId, x, y, amount: earned }]);

    // Level check
    if (balance + earned > level * 10000) {
      setLevel(l => l + 1);
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  // Buy upgrade (Tap Power)
  const upgradeCost = tapPower * 1500;
  const buyUpgrade = () => {
    if (balance >= upgradeCost) {
      setBalance(b => b - upgradeCost);
      setTapPower(p => p + 1);
      triggerHaptic('heavy');
      confetti({ particleCount: 50, spread: 60 });
    }
  };

  // Unlock artwork
  const unlockArtwork = (id: string) => {
    const art = artworks.find(a => a.id === id);
    if (art && !art.unlocked && balance >= art.cost) {
      setBalance(b => b - art.cost);
      setArtworks(artworks.map(a => a.id === id ? { ...a, unlocked: true } : a));
      triggerHaptic('heavy');
      confetti({ particleCount: 100, spread: 90, origin: { y: 0.5 } });
    }
  };

  // Complete task
  const completeTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task && !task.completed) {
      setBalance(b => b + task.reward);
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: true } : t));
      triggerHaptic('medium');
      confetti({ particleCount: 60, spread: 70 });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-slate-100 max-w-md mx-auto relative shadow-2xl pb-24">
      
      {/* Telegram User Header / Mini App Top Bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur border-b border-slate-800 sticky top-0 z-30">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md overflow-hidden border border-blue-400/30">
            {tgUser?.photo_url ? (
              <img src={tgUser.photo_url} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="font-semibold text-sm flex items-center gap-1.5">
              <span>{tgUser ? `${tgUser.first_name} ${tgUser.last_name || ''}` : 'Art Collector'}</span>
              <ShieldCheck className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xs text-blue-300 font-medium">Level {level} • Master Curator</div>
          </div>
        </div>

        <div className="flex items-center bg-blue-950/60 border border-blue-500/30 px-3 py-1.5 rounded-full shadow-inner">
          <Sparkles className="w-4 h-4 text-amber-400 mr-1.5 animate-pulse" />
          <span className="text-xs text-amber-300 font-bold tracking-wide">TMA v1.0</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-4 py-4 overflow-y-auto">
        
        {/* TAB 1: TAP & EARN */}
        {activeTab === 'tap' && (
          <div className="flex flex-col items-center justify-center space-y-6 pt-2">
            
            {/* Balance Display */}
            <div className="text-center">
              <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-1">Total $ART Balance</div>
              <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 flex items-center justify-center gap-2 drop-shadow">
                <Coins className="w-8 h-8 text-amber-400" />
                <span>{balance.toLocaleString()}</span>
              </div>
            </div>

            {/* Tap Masterpiece Canvas */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-2 cursor-pointer group" onClick={handleTap} onTouchStart={handleTap}>
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/30 to-purple-600/30 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
              
              <div className="relative w-full h-full rounded-3xl overflow-hidden border-4 border-blue-500/40 shadow-2xl bg-slate-900 flex items-center justify-center active:scale-95 transition-transform duration-100 box-glow">
                <img 
                  src={artworks.find(a => a.unlocked && a.multiplier === Math.max(...artworks.filter(x => x.unlocked).map(x => x.multiplier)))?.image || artworks[0].image} 
                  alt="Active Masterpiece" 
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-4 text-center">
                  <span className="text-xs text-blue-300 font-semibold uppercase tracking-wider">Tap to Appreciate</span>
                  <span className="text-lg font-bold text-white drop-shadow">+{tapPower * artworks.filter(a => a.unlocked).reduce((acc, a) => acc + a.multiplier, 0)} $ART / tap</span>
                </div>
              </div>

              {/* Floating reward animations */}
              {floatingTexts.map(ft => (
                <div 
                  key={ft.id}
                  className="absolute pointer-events-none text-amber-300 font-black text-xl animate-float drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] z-50"
                  style={{ left: ft.x - 15, top: ft.y - 20 }}
                >
                  +{ft.amount}
                </div>
              ))}
            </div>

            {/* Energy Bar */}
            <div className="w-full max-w-xs space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-slate-300">
                <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-400" /> Energy</span>
                <span>{energy} / {maxEnergy}</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-300 shadow"
                  style={{ width: `${(energy / maxEnergy) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Boost / Upgrade Button */}
            <div className="w-full max-w-xs bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-sm">Tap Power Lvl {tapPower}</div>
                  <div className="text-xs text-amber-400 font-medium flex items-center gap-1">
                    <Coins className="w-3 h-3" /> Cost: {upgradeCost.toLocaleString()} $ART
                  </div>
                </div>
              </div>
              <button 
                onClick={buyUpgrade}
                disabled={balance < upgradeCost}
                className={`px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-1.5 ${
                  balance >= upgradeCost 
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white cursor-pointer active:scale-95' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <ArrowUpCircle className="w-4 h-4" /> Upgrade
              </button>
            </div>

          </div>
        )}

        {/* TAB 2: GALLERY */}
        {activeTab === 'gallery' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Palette className="w-5 h-5 text-blue-400" /> Art Gallery & NFTs
              </h2>
              <span className="text-xs bg-blue-950 text-blue-300 px-2.5 py-1 rounded-full border border-blue-800 font-medium">
                {artworks.filter(a => a.unlocked).length} / {artworks.length} Unlocked
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {artworks.map(art => (
                <div 
                  key={art.id} 
                  className={`relative rounded-2xl overflow-hidden border transition-all ${
                    art.unlocked 
                      ? 'bg-slate-900/90 border-blue-500/40 shadow-lg shadow-blue-950/40' 
                      : 'bg-slate-900/40 border-slate-800 opacity-80'
                  }`}
                >
                  <div className="flex">
                    <div className="w-32 h-32 relative flex-shrink-0">
                      <img src={art.image} alt={art.name} className="w-full h-full object-cover" />
                      {!art.unlocked && (
                        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center">
                          <Lock className="w-6 h-6 text-slate-400" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full ${
                            art.rarity === 'Legendary' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                            art.rarity === 'Epic' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                            art.rarity === 'Rare' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' :
                            'bg-slate-700/50 text-slate-300 border border-slate-600'
                          }`}>
                            {art.rarity}
                          </span>
                          <span className="text-xs text-blue-400 font-bold">+{art.multiplier}x Multiplier</span>
                        </div>
                        <h3 className="font-bold text-sm mt-1">{art.name}</h3>
                        <p className="text-xs text-slate-400">By {art.artist}</p>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        {art.unlocked ? (
                          <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                            <Check className="w-4 h-4" /> Unlocked & Active
                          </div>
                        ) : (
                          <button
                            onClick={() => unlockArtwork(art.id)}
                            disabled={balance < art.cost}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 shadow transition-all ${
                              balance >= art.cost
                                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 cursor-pointer'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" /> Unlock ({art.cost.toLocaleString()})
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: QUESTS */}
        {activeTab === 'quests' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-400" /> Daily Quests & Airdrop
              </h2>
              <span className="text-xs text-slate-400 font-medium">Earn free $ART</span>
            </div>

            <div className="space-y-3">
              {tasks.map(task => (
                <div 
                  key={task.id}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-md"
                >
                  <div className="flex items-center space-x-3.5 pr-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      task.completed ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}>
                      {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm">{task.title}</h4>
                      <p className="text-xs text-amber-400 font-bold flex items-center gap-1 mt-0.5">
                        <Coins className="w-3.5 h-3.5" /> +{task.reward.toLocaleString()} $ART
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => completeTask(task.id)}
                    disabled={task.completed}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex-shrink-0 transition-all ${
                      task.completed 
                        ? 'bg-slate-800 text-emerald-400 cursor-default border border-emerald-500/20' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow'
                    }`}
                  >
                    {task.completed ? 'Completed' : 'Claim'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: LEADERBOARD */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" /> Curator Leaderboard
              </h2>
              <span className="text-xs text-slate-400 font-medium">Global Top</span>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-lg divide-y divide-slate-800">
              {[
                { rank: 1, name: 'Satoshi Art', score: '2,450,000 $ART', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80' },
                { rank: 2, name: 'Lucretia (You)', score: `${balance.toLocaleString()} $ART`, avatar: tgUser?.photo_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', isUser: true },
                { rank: 3, name: 'CryptoCanvas', score: '1,120,500 $ART', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80' },
                { rank: 4, name: 'PixelMaster', score: '890,200 $ART', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80' },
                { rank: 5, name: 'MonetBot', score: '654,000 $ART', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80' },
              ].map(item => (
                <div key={item.rank} className={`flex items-center justify-between p-3.5 ${item.isUser ? 'bg-blue-950/40 border-l-4 border-blue-500' : ''}`}>
                  <div className="flex items-center space-x-3">
                    <span className={`w-6 text-center font-bold text-sm ${item.rank === 1 ? 'text-amber-400' : item.rank === 2 ? 'text-slate-300' : item.rank === 3 ? 'text-amber-600' : 'text-slate-500'}`}>
                      #{item.rank}
                    </span>
                    <img src={item.avatar} alt={item.name} className="w-9 h-9 rounded-full object-cover border border-slate-700" />
                    <div>
                      <div className="font-semibold text-sm flex items-center gap-1">
                        {item.name} {item.isUser && <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded-md">You</span>}
                      </div>
                      <div className="text-xs text-slate-400">Level {item.isUser ? level : 12 - item.rank}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-amber-400">{item.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PROFILE & WALLET */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" /> Telegram Profile & Wallet
              </h2>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-blue-600/20 border-2 border-blue-400/50 overflow-hidden flex items-center justify-center">
                {tgUser?.photo_url ? (
                  <img src={tgUser.photo_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-blue-400" />
                )}
              </div>

              <div>
                <h3 className="font-bold text-lg">{tgUser ? `${tgUser.first_name} ${tgUser.last_name || ''}` : 'Art Collector'}</h3>
                <p className="text-xs text-blue-400">@{tgUser?.username || 'art_collector_tg'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-xs text-slate-400">Total Earned</div>
                  <div className="text-sm font-bold text-amber-400 mt-1">{totalEarned.toLocaleString()} $ART</div>
                </div>
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-xs text-slate-400">Masterpieces</div>
                  <div className="text-sm font-bold text-blue-400 mt-1">{artworks.filter(a => a.unlocked).length} Collected</div>
                </div>
              </div>

              <div className="pt-2">
                <button 
                  onClick={() => {
                    navigator.clipboard?.writeText('https://t.me/ArtDropBot/app');
                    alert('Invite link copied to clipboard!');
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" /> Invite Friends & Earn 2,500 $ART
                </button>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Telegram Mini App Bottom Navigation Bar */}
      <nav className="absolute bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 px-2 py-2 flex justify-around items-center z-40">
        {[
          { id: 'tap', label: 'Tap', icon: Coins },
          { id: 'gallery', label: 'Gallery', icon: Palette },
          { id: 'quests', label: 'Quests', icon: Gift },
          { id: 'leaderboard', label: 'Rank', icon: Trophy },
          { id: 'profile', label: 'Profile', icon: User },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                triggerHaptic('light');
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all ${
                isActive ? 'text-blue-400 bg-blue-500/10 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-blue-400 scale-110' : ''}`} />
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}
