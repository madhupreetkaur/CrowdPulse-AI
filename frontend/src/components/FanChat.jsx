import React, { useState, useRef, useEffect } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

export default function FanChat({ language }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'assistant',
      text: getWelcomeMessage(language),
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const messagesEndRef = useRef(null);

  // Automatically scroll to bottom of chat when messages or loading state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  function getWelcomeMessage(lang) {
    switch (lang) {
      case 'Spanish':
        return '¡Hola! Soy tu asistente de CrowdPulse AI. ¿Cómo te puedo ayudar hoy con respecto a las puertas del estadio, asientos o transporte?';
      case 'French':
        return "Bonjour! Je suis votre assistant CrowdPulse AI. Comment puis-je vous aider aujourd'hui concernant les portes du stade, les sièges ou les transports?";
      case 'Hindi':
        return 'नमस्ते! मैं क्राउडपल्स एआई सहायक हूँ। आज मैं स्टेडियम के गेट, सीटों या परिवहन के बारे में आपकी क्या मदद कर सकता हूँ?';
      case 'Telugu':
        return 'నమస్తే! నేను క్రౌడ్‌పల్స్ ఐ సహాయకుడిని. ఈ రోజు స్టేడియం గేట్లు, సీట్లు లేదా రవాణా గురించి నేను మీకు ఎలా సహాయపడగలను?';
      default:
        return 'Hello! I am your CrowdPulse AI assistant. How can I help you today regarding stadium gates, seating zones, restrooms, or transportation?';
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const questionText = input.trim();
    if (!questionText) return;

    // Add user message to state
    const userMessageId = `msg-${Date.now()}-user`;
    const userMsg = {
      id: userMessageId,
      sender: 'user',
      text: questionText,
      timestamp: new Date()
    };
    
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setErrorMsg('');

    try {
      const askGemini = httpsCallable(functions, 'askGemini');
      const response = await askGemini({ question: questionText, language });
      
      const assistantMessageId = `msg-${Date.now()}-assistant`;
      const assistantMsg = {
        id: assistantMessageId,
        sender: 'assistant',
        text: response.data?.answer || 'Information is not currently available.',
        timestamp: new Date()
      };
      
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Error invoking askGemini Cloud Function:', err);
      const errorMessageId = `msg-${Date.now()}-error`;
      const errorMsgText = err.message || 'Unable to connect to the assistant. Please check your emulator or connection and try again.';
      
      setMessages((prev) => [
        ...prev,
        {
          id: errorMessageId,
          sender: 'assistant',
          text: `⚠️ Error: ${errorMsgText}`,
          timestamp: new Date(),
          isError: true
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-banner">
        <div className="chat-banner-info">
          <span className="status-dot" aria-hidden="true"></span>
          <span className="chat-banner-title">Lusail Stadium Assistant</span>
        </div>
        <span className="chat-banner-lang" aria-label={`Language set to ${language}`}>
          {language}
        </span>
      </div>

      <div 
        className="chat-messages" 
        role="log" 
        aria-live="polite" 
        aria-label="Chat messages history"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`message-wrapper ${msg.sender}`}
          >
            <div 
              className="message-bubble"
              style={msg.isError ? { borderLeft: '4px solid #ef4444', backgroundColor: 'rgba(239, 68, 68, 0.05)' } : {}}
            >
              {msg.text}
            </div>
            <span className="message-meta">
              {msg.sender === 'user' ? 'You' : 'AI'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="chat-loading" aria-label="AI is thinking">
            <span className="chat-dot"></span>
            <span className="chat-dot"></span>
            <span className="chat-dot"></span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSubmit} aria-label="Send message to assistant">
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Type your question here in ${language}...`}
          aria-label="Write your question"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="chat-send-btn"
          disabled={isLoading || !input.trim()}
          aria-label="Send question"
        >
          {isLoading ? <span className="spinner" aria-hidden="true"></span> : 'Send'}
        </button>
      </form>
    </div>
  );
}
