import { useMemo, useState } from 'react';
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const quickReplies = [
  'How do paid plans work?',
  'Why can’t I download PDF?',
  'How do I post a listing?',
  'How do ratings work?'
];

const getBotReply = (text) => {
  const message = text.toLowerCase();

  if (message.includes('plan') || message.includes('upgrade') || message.includes('paid')) {
    return 'Open Upgrade from the menu. Plans start at Rs 199 for one listing, monthly is Rs 349 for 10 listings, and Pro gives priority display plus Rs 9 PDF downloads.';
  }
  if (message.includes('pdf') || message.includes('download') || message.includes('agreement')) {
    return 'Agreement PDFs are locked until the PDF fee is paid. Go to Agreements, click Pay PDF fee, then Download PDF. Direct PDF links are blocked by the server.';
  }
  if (message.includes('post') || message.includes('listing') || message.includes('room')) {
    return 'To post a room, upgrade to a paid listing plan first, then open Post Room from the menu and fill in property details, photos, price, and location.';
  }
  if (message.includes('rating') || message.includes('review')) {
    return 'Ratings are available after a tenant is confirmed. Tenants can rate owners from My Applications, and owners can rate tenants from Received Apps.';
  }
  if (message.includes('contact') || message.includes('support') || message.includes('help')) {
    return 'For support, describe the issue here with the page name and error message. For payment problems, include the plan name and account email.';
  }

  return 'I can help with upgrades, listing posts, PDF payments, agreements, applications, and ratings. Try asking about one of those.';
};

export default function SupportChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi, I’m RoomSync Help. Ask me about plans, PDF charges, listings, agreements, or ratings.' }
  ]);

  const canSend = useMemo(() => input.trim().length > 0, [input]);

  const sendMessage = (text = input) => {
    const clean = text.trim();
    if (!clean) return;

    setMessages(prev => [
      ...prev,
      { from: 'user', text: clean },
      { from: 'bot', text: getBotReply(clean) }
    ]);
    setInput('');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-xl shadow-blue-500/30 transition hover:bg-primary-700"
        aria-label="Open support chatbot"
      >
        <ChatBubbleLeftRightIcon className="h-7 w-7" />
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 flex h-[520px] w-[360px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-950">
          <div className="flex items-center justify-between border-b border-gray-100 bg-primary-600 px-5 py-4 text-white dark:border-gray-800">
            <div>
              <p className="font-bold">RoomSync Help</p>
              <p className="text-xs text-blue-100">Support chatbot</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-white/10 p-2 transition hover:bg-white/20"
              aria-label="Close support chatbot"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div key={`${message.from}-${index}`} className={`flex ${message.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[82%] rounded-2xl px-4 py-2 text-sm leading-6 ${
                  message.from === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-100'
                }`}>
                  {message.text}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 p-3 dark:border-gray-800">
            <div className="mb-3 flex gap-2 overflow-x-auto">
              {quickReplies.map(reply => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => sendMessage(reply)}
                  className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-200 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  {reply}
                </button>
              ))}
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type your question..."
                className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-900"
              />
              <button
                type="submit"
                disabled={!canSend}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white transition hover:bg-primary-700 disabled:opacity-40"
                aria-label="Send message"
              >
                <PaperAirplaneIcon className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
