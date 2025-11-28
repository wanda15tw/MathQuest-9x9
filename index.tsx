import { GoogleGenAI } from "@google/genai";
import React, { useState, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";

// --- TYPES & CONSTANTS (Converted from types.ts) ---
const GameState = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  SUMMARY: 'SUMMARY'
};

// --- SERVICES (Converted from services/geminiService.ts) ---
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getMathStory = async (a, b) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a very short, fun, 1-sentence story for a child that involves the multiplication math problem: ${a} x ${b}. Use emojis.`,
      config: {
        systemInstruction: "You are a cheerful math tutor for 7-year-olds.",
        temperature: 0.7,
      }
    });
    return response.text || "Let's multiply!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Math is fun! Can you solve this one?";
  }
};

const getExplanation = async (a, b) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Explain how to solve ${a} x ${b} to a child using simple repeated addition or a visual grouping metaphor. Keep it under 20 words.`,
      config: {
        systemInstruction: "You are a helpful teacher.",
      }
    });
    return response.text || `${a} groups of ${b} makes ${a * b}!`;
  } catch (error) {
    console.error("Gemini Error:", error);
    return `Think of it as adding ${b}, ${a} times!`;
  }
};

const getEncouragement = async (score, total) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Give a short, enthusiastic message for a child who got ${score} out of ${total} correct on a multiplication quiz. Use emojis.`,
    });
    return response.text || "Great job! Keep practicing!";
  } catch (error) {
    return "You did awesome! Keep it up!";
  }
};

// --- ICONS (Converted from components/Icons.tsx) ---
const StarIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
  </svg>
);

const BrainIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
  </svg>
);

const RefreshIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
);

const CheckCircleIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const XCircleIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const LightbulbIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-1.946m9-5.354c0-3.573-2.924-6.47-6.528-6.47-3.604 0-6.528 2.897-6.528 6.47 0 2.39 1.306 4.496 3.25 5.603 1.18.67 1.956 1.833 2.052 3.125h2.452c.096-1.292.872-2.455 2.052-3.125A6.47 6.47 0 0021 10.646z" />
  </svg>
);

// --- COMPONENT: Keypad (Converted from components/Keypad.tsx) ---
const Keypad = ({ onPress, onDelete, onSubmit, disabled }) => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'GO'];

  return (
    <div className="grid grid-cols-3 gap-3 w-full max-w-sm mx-auto">
      {keys.map((key) => {
        const isAction = key === 'GO' || key === 'C';
        const isSubmit = key === 'GO';
        const isDelete = key === 'C';
        
        return (
          <button
            key={key}
            disabled={disabled}
            onClick={() => {
              if (isDelete) onDelete();
              else if (isSubmit) onSubmit();
              else onPress(key);
            }}
            className={`
              h-16 rounded-2xl text-2xl font-bold shadow-b-4 transition-all active:translate-y-1 active:shadow-none
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              ${
                isSubmit
                  ? 'bg-green-500 hover:bg-green-600 text-white shadow-green-700'
                  : isDelete
                  ? 'bg-red-400 hover:bg-red-500 text-white shadow-red-600'
                  : 'bg-white hover:bg-gray-50 text-gray-700 shadow-gray-300 border-2 border-gray-100'
              }
            `}
          >
            {isDelete ? '⌫' : key}
          </button>
        );
      })}
    </div>
  );
};

// --- MAIN APP COMPONENT (Converted from App.tsx) ---
const App = () => {
  const [gameState, setGameState] = useState(GameState.MENU);
  const [currentQuestion, setCurrentQuestion] = useState({ a: 1, b: 1, answer: 1 });
  const [userAnswer, setUserAnswer] = useState('');
  const [history, setHistory] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [aiMessage, setAiMessage] = useState('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [feedback, setFeedback] = useState('none');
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

  const handleInput = (digit) => {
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

// --- INITIALIZATION ---
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);