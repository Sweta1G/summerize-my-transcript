import React, { useState } from 'react';

export default function App() {
  const [transcript, setTranscript] = useState('');
  const [prompt, setPrompt] = useState('');
  const [summary, setSummary] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => setTranscript(evt.target.result);
      reader.readAsText(file);
    }
  };

  const handleSummarize = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('http://localhost:5000/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, prompt })
      });
      const data = await res.json();
      setSummary(data.summary || '');
    } catch (err) {
      setMessage('Error generating summary');
    }
    setLoading(false);
  };

  const handleSend = async () => {
    setLoading(true);
    setMessage('');
    console.log('Sending summary:', summary); // Log the full summary being sent
    try {
      const res = await fetch('http://localhost:5000/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, summary })
      });
      const data = await res.json();
      setMessage(data.message || 'Email sent!');
    } catch (err) {
      setMessage('Error sending email');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', fontFamily: 'sans-serif' }}>
      <h2>AI Meeting Notes Summarizer</h2>
      <div>
        <label>Upload Transcript: </label>
        <input type="file" accept=".txt" onChange={handleFileChange} />
      </div>
      <div>
        <label>Or Paste Transcript:</label>
        <textarea rows={5} style={{ width: '100%' }} value={transcript} onChange={e => setTranscript(e.target.value)} />
      </div>
      <div>
        <label>Custom Prompt:</label>
        <input style={{ width: '100%' }} value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="e.g. Summarize in bullet points for executives" />
      </div>
      <button onClick={handleSummarize} disabled={loading || !transcript || !prompt} style={{ margin: '1rem 0' }}>
        {loading ? 'Generating...' : 'Generate Summary'}
      </button>
      <div>
        <label>Summary (editable):</label>
        <textarea rows={8} style={{ width: '100%' }} value={summary} onChange={e => setSummary(e.target.value)} />
      </div>
      <div>
        <label>Send to Email:</label>
        <input style={{ width: '100%' }} value={email} onChange={e => setEmail(e.target.value)} placeholder="recipient@example.com" />
      </div>
      <button onClick={handleSend} disabled={loading || !summary || !email} style={{ margin: '1rem 0' }}>
        {loading ? 'Sending...' : 'Send Summary'}
      </button>
      {message && <div style={{ color: 'green', marginTop: 10 }}>{message}</div>}
    </div>
  );
}
