import {useEffect, useState} from 'react';
import io from 'socket.io-client';

const socket = io('http://localhost:5000');
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    socket.on("receiveAnnouncement", (data) => {
      setMessages((prev) => [...prev, data]);
    });
    return () => {
      socket.off("receiveAnnouncement");
    };
  }, []);

  const sendAnnouncement = () => {
    if (!message.trim()) return;
    socket.emit("sendAnnouncement", message);
    setMessage("");
  };

  return (
    <div>
      <h2>college live Announcement</h2>
      <input
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      placeholder="Enter announcement"
    />
    <button onClick={sendAnnouncement}>Send</button>
    <h3>Notifications: {messages.length}</h3>
    {messages.map((msg, index) => (
      
    <p key={index}>{msg}</p>
    ))}
  </div>
  );