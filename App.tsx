import React, { useState, useEffect, useCallback } from 'react';
import { GameState, Question, HistoryItem } from './types';
import { getMathStory, getExplanation, getEncouragement } from './services/geminiService';
import { StarIcon, BrainIcon, RefreshIcon, CheckCircleIcon, XCircleIcon, LightbulbIcon } from './components/Icons';
import Keypad from './components/Keypad';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentQuestion, setCurrentQuestion] = useState<Question>({ a: 1, b: 1, answer: 1 });
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [aiMessage, setAiMessage] = useState<string>('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'incorrect'>('none');
  const [showHint, setShowHint] = useState(false);
  const [hintText, setHintText] = useState('');

  // Generate a random question
  const generateQuestion = useCallback(() => {
    // Focus on 2-9 mainly, but include 1 sometimes
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    setCurrentQuestion({ a, b, answer: a * b });
    setUserAnswer('');
    setFeedback('none');
    setShowHint(false);
    setHintText('');
    setAiMessage('');
    
    // 30% chance to fetch a fun math story for the question automatically
    if (Math.random() < 0.3) {
      setIsLoadingAI(true);
      getMathStory(a, b).then(story => {
        setAiMessage(story);
        setIsLoadingAI(false);
      });
    }
  }, []);

  const startGame = () => {
    setScore(0);
    setHistory([]);
    setStreak(0);
    setGameState(GameState.PLAYING);
    generateQuestion();
  };

  const handleInput = (digit: string) => {
    if (userAnswer.length < 3) {
      setUserAnswer(prev => prev + digit);
    }
  };

  const handleDelete = () => {
    setUserAnswer(prev => prev.slice(0, -1));
  };

  const handleSubmit = useCallback(async () => {
    if (!userAnswer) return;

    const val = parseInt(userAnswer, 10);
    const isCorrect = val === currentQuestion.answer;
    
    setFeedback(isCorrect ? 'correct' : 'incorrect');

    if (isCorrect) {
      setScore(prev => prev + 1);
      setStreak(prev => prev + 1);
      // Wait a moment then next question
      setTimeout(() => {
        generateQuestion();
      }, 1500);
    } else {
      setStreak(0);
      // If wrong, ask AI for a hint to display
      setIsLoadingAI(true);
      const hint = await getExplanation(currentQuestion.a, currentQuestion.b);
      setHintText(hint);
      setShowHint(true);
      setIsLoadingAI(false);
    }

    setHistory(prev => [
      ...prev, 
      { 
        question: currentQuestion, 
        userAnswer: val, 
        isCorrect, 
        timestamp: Date.now() 
      }
    ]);
  }, [userAnswer, currentQuestion, generateQuestion]);

  const fetchEncouragement = useCallback(async () => {
    setIsLoadingAI(true);
    const msg = await getEncouragement(score, history.length);
    setAiMessage(msg);
    setIsLoadingAI(false);
  }, [score, history]);

  useEffect(() => {
    if (gameState === GameState.SUMMARY) {
      fetchEncouragement();
    }
  }, [gameState, fetchEncouragement]);

  // Request hint manually
  const handleRequestHint = async () => {
    if (hintText) {
        setShowHint(true);
        return;
    }
    setIsLoadingAI(true);
    const hint = await getExplanation(currentQuestion.a, currentQuestion.b);
    setHintText(hint);
    setShowHint(true);
    setIsLoadingAI(false);
  };

  // Render Methods

  if (gameState === GameState.MENU) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-400 to-indigo-600 flex flex-col items-center justify-center p-4 text-white font-sans">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-3xl shadow-2xl w-full max-w-md text-center border border-white/20">
          <div className="mb-6 flex justify-center">
             <div className="bg-yellow-400 p-4 rounded-full shadow-lg animate-bounce-short">
                <BrainIcon className="w-16 h-16 text-indigo-900" />
             </div>
          </div>
          <h1 className="text-5xl font-black mb-2 drop-shadow-md tracking-tight">MathQuest</h1>
          <h2 className="text-2xl font-bold mb-8 text-blue-100">9x9 Adventure</h2>
          
          <button 
            onClick={startGame}
            className="w-full bg-yellow-400 hover:bg-yellow-300 text-indigo-900 text-2xl font-black py-6 px-8 rounded-2xl shadow-[0_6px_0_rgb(180,83,9)] active:shadow-none active:translate-y-[6px] transition-all transform hover:scale-105"
          >
            START GAME 🚀
          </button>

          <p className="mt-6 text-blue-100 text-sm opacity-80">
            Powered by AI Tutor
          </p>
        </div>
      </div>
    );
  }

  if (gameState === GameState.SUMMARY) {
    return (
      <div className="min-h-screen bg-indigo-50 flex flex-col items-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-6 mt-10">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-black text-indigo-600 mb-2">Adventure Complete!</h2>
            <div className="flex items-center justify-center space-x-2 text-yellow-500 mb-4">
               {[...Array(3)].map((_, i) => (
                 <StarIcon key={i} className={`w-12 h-12 ${score > (history.length * 0.3 * (i+1)) ? 'fill-yellow-400' : 'text-gray-200'}`} />
               ))}
            </div>
            <p className="text-gray-600 text-lg">You got <span className="font-bold text-indigo-600 text-2xl">{score}</span> correct!</p>
          </div>

          {/* AI Message */}
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-xl mb-6">
             <div className="flex items-start">
               <span className="text-2xl mr-3">🤖</span>
               <div>
                  <p className="font-bold text-blue-800 text-sm mb-1">AI Tutor says:</p>
                  <p className="text-blue-900 leading-snug">
                    {isLoadingAI ? "Thinking..." : aiMessage}
                  </p>
               </div>
             </div>
          </div>

          <div className="space-y-3 mb-8 max-h-60 overflow-y-auto pr-2">
            {history.map((item, idx) => (
              <div key={idx} className={`flex justify-between items-center p-3 rounded-xl border-2 ${item.isCorrect ? 'border-green-100 bg-green-50' : 'border-red-100 bg-red-50'}`}>
                <span className="font-bold text-lg text-gray-700">{item.question.a} × {item.question.b} = ?</span>
                <div className="flex items-center space-x-3">
                  <span className={`font-bold ${item.isCorrect ? 'text-green-600' : 'text-red-500 line-through'}`}>
                    {item.userAnswer}
                  </span>
                  {!item.isCorrect && <span className="text-green-600 font-bold">{item.question.answer}</span>}
                  {item.isCorrect ? <CheckCircleIcon className="w-6 h-6 text-green-500" /> : <XCircleIcon className="w-6 h-6 text-red-500" />}
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={() => setGameState(GameState.MENU)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-bold py-4 rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2"
          >
            <RefreshIcon className="w-6 h-6" /> Play Again
          </button>
        </div>
      </div>
    );
  }

  // PLAYING STATE
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <button onClick={() => setGameState(GameState.SUMMARY)} className="text-sm font-bold text-gray-400 hover:text-red-500">
          EXIT
        </button>
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-yellow-100 px-3 py-1 rounded-full text-yellow-700 font-bold text-sm">
             <StarIcon className="w-4 h-4 mr-1 fill-yellow-500 text-yellow-500" /> {score}
          </div>
          <div className="flex items-center bg-orange-100 px-3 py-1 rounded-full text-orange-700 font-bold text-sm">
             🔥 {streak}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-4 max-w-lg mx-auto w-full">
        
        {/* AI Buddy Bubble */}
        {(aiMessage || hintText) && (
          <div className={`mb-6 p-4 rounded-2xl relative w-full transform transition-all duration-300 ${feedback === 'incorrect' ? 'bg-red-50 border-2 border-red-200' : 'bg-blue-50 border-2 border-blue-200'}`}>
             <div className="absolute -bottom-2 left-8 w-4 h-4 bg-inherit border-b-2 border-r-2 border-inherit transform rotate-45"></div>
             <div className="flex gap-3">
               <div className="bg-white p-2 rounded-full h-10 w-10 flex items-center justify-center shadow-sm text-xl">
                 🤖
               </div>
               <div className="flex-1">
                 <p className="text-sm font-bold opacity-70 mb-1">
                    {feedback === 'incorrect' ? "Let's learn!" : "Fun Fact!"}
                 </p>
                 <p className="text-gray-800 text-md leading-tight">
                   {isLoadingAI ? "Thinking..." : (feedback === 'incorrect' && showHint ? hintText : aiMessage)}
                 </p>
               </div>
             </div>
          </div>
        )}

        {/* Question Card */}
        <div className={`bg-white w-full rounded-3xl shadow-[0_8px_0_rgba(0,0,0,0.05)] p-8 text-center mb-8 border-4 transition-colors duration-300 ${
            feedback === 'correct' ? 'border-green-400 bg-green-50' : 
            feedback === 'incorrect' ? 'border-red-400 bg-red-50' : 'border-white'
          }`}>
          <div className="flex justify-center items-center space-x-4 text-6xl sm:text-7xl font-black text-slate-700">
             <span>{currentQuestion.a}</span>
             <span className="text-blue-400">×</span>
             <span>{currentQuestion.b}</span>
          </div>
          <div className="mt-8 relative">
             <div className="h-20 bg-slate-100 rounded-xl border-2 border-slate-200 flex items-center justify-center">
                <span className={`text-5xl font-bold ${feedback === 'correct' ? 'text-green-600' : feedback === 'incorrect' ? 'text-red-500' : 'text-slate-800'}`}>
                  {userAnswer || (feedback === 'none' ? '?' : '')}
                </span>
                <span className="animate-pulse ml-1 w-1 h-8 bg-slate-400 block" style={{ opacity: userAnswer ? 0 : 1 }}></span>
             </div>
             
             {/* Feedback Icon Overlay */}
             {feedback !== 'none' && (
                <div className="absolute right-[-10px] top-[-10px]">
                   {feedback === 'correct' 
                     ? <CheckCircleIcon className="w-10 h-10 text-green-500 fill-white bg-white rounded-full" />
                     : <XCircleIcon className="w-10 h-10 text-red-500 fill-white bg-white rounded-full" />
                   }
                </div>
             )}
          </div>
        </div>
        
        {/* Helper Action */}
        {feedback === 'none' && !aiMessage && (
            <button 
                onClick={handleRequestHint}
                className="mb-6 flex items-center gap-2 text-indigo-500 font-bold hover:bg-indigo-50 px-4 py-2 rounded-full transition-colors text-sm"
            >
                <LightbulbIcon className="w-5 h-5" /> Need a hint?
            </button>
        )}

        {/* Keypad */}
        <Keypad 
          onPress={handleInput} 
          onDelete={handleDelete} 
          onSubmit={handleSubmit} 
          disabled={feedback === 'correct'} // Lock input when showing success
        />

      </div>
    </div>
  );
};

export default App;
