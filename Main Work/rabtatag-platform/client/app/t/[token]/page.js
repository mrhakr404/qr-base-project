'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function ScanPage() {
  const { token } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`http://localhost:5000/api/qr/resolve/${token}`)
      .then(res => {
        if (!res.ok) throw new Error('QR tag not found');
        return res.json();
      })
      .then(data => setVehicle(data))
      .catch(err => setError(err.message));
  }, [token]);

  const sendMessage = async () => {
    if (!message.trim()) return;
    setSending(true);
    // Abhi ke liye sirf console mein — bot integration baad mein karenge
    console.log('Message to owner:', message);
    alert('Message bhej diya gaya (Bot integration Phase 3 mein hoga)');
    setSending(false);
  };

  if (error) {
    return (
      <div style={{ maxWidth: 400, margin: '80px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
        <h2>❌ {error}</h2>
      </div>
    );
  }

  if (!vehicle) {
    return <div style={{ textAlign: 'center', marginTop: 80 }}>Loading...</div>;
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', fontFamily: 'sans-serif', textAlign: 'center' }}>
      <h2>🚗 RabtaTag</h2>
      <p><b>Vehicle:</b> {vehicle.vehicle_number}</p>
      <p><b>Model:</b> {vehicle.model}</p>
      <hr style={{ margin: '20px 0' }} />
      <h3>Owner Ko Message Bhejein</h3>
      <textarea
        placeholder="e.g. Aapki gaari raste mein hai, please move karein"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        style={{ width: '100%', height: 80, padding: 10, marginBottom: 10 }}
      />
      <button
        onClick={sendMessage}
        disabled={sending}
        style={{ width: '100%', padding: 10, background: '#1FA37C', color: 'white', border: 'none' }}
      >
        {sending ? 'Sending...' : 'Send Message'}
      </button>
    </div>
  );
}