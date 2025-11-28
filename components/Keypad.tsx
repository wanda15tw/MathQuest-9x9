import React from 'react';

interface KeypadProps {
  onPress: (digit: string) => void;
  onDelete: () => void;
  onSubmit: () => void;
  disabled?: boolean;
}

const Keypad: React.FC<KeypadProps> = ({ onPress, onDelete, onSubmit, disabled }) => {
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

export default Keypad;
