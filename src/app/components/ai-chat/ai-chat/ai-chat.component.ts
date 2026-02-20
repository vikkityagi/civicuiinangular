import { Component, OnInit } from '@angular/core';
import { AiService } from 'src/app/services/ai.service';

@Component({
  selector: 'app-ai-chat',
  templateUrl: './ai-chat.component.html',
  styleUrls: ['./ai-chat.component.css']
})
export class AiChatComponent implements OnInit {

  userText: string = '';
  messages: any[] = [];
  webkitSpeechRecognition: any;

  // Greeting / onboarding state
  greetingPhase: 'initial' | 'asking-name' | 'greeted' = 'initial';
  userName: string = '';

  constructor(private aiService: AiService) { }

  ngOnInit(): void {
    const storedName = sessionStorage.getItem('user_name');

    if (storedName) {
      this.userName = storedName;
      this.greetingPhase = 'greeted';

      this.messages.push({
        from: 'ai',
        text: `👋 Welcome back, ${this.userName}! Main Civic Support AI hoon. Aaj main aapki kaise madad kar sakta hoon?`
      });
    } else {
      this.greetingPhase = 'asking-name';

      this.messages.push({
        from: 'ai',
        text: '👋 Hello! Main Civic Support AI hoon. What is your name? (Aapka naam kya hai?)'
      });
    }
  }

  send() {

    if (!this.userText.trim()) {
      return;
    }

    const text = this.userText.trim();

    // If we are still in the greeting flow, treat this input as the user's name
    if (this.greetingPhase !== 'greeted') {
      this.messages.push({
        from: 'user',
        text
      });

      this.userText = '';
      this.handleNameInput(text);
      return;
    }

    // Normal conversation flow
    this.messages.push({
      from: 'user',
      text
    });

    this.userText = '';

    // ✅ get same user id every time
    const userId = this.getUserId();

    // ✅ send user_id to backend
    this.aiService.sendMessage(text, userId).subscribe(res => {

      this.messages.push({
        from: 'ai',
        text: res.message
      });

      // open browser if action present
      if (res.action?.type === 'OPEN_BROWSER') {
        window.open(res.action.url, '_blank');
      }

    }, err => {
      this.messages.push({
        from: 'ai',
        text: "Server error 😓 Backend chal raha hai na?"
      });
    });
  }

  handleNameInput(name: string): void {
    const trimmedName = name.trim();

    if (!trimmedName) {
      this.messages.push({
        from: 'ai',
        text: 'Mujhe aapka naam sahi se samajh nahi aaya. Please apna naam phir se likhiye.'
      });
      return;
    }

    this.userName = trimmedName;
    sessionStorage.setItem('user_name', this.userName);
    this.greetingPhase = 'greeted';

    this.messages.push({
      from: 'ai',
      text: `Namaste, ${this.userName}! 👋`
    });

    this.messages.push({
      from: 'ai',
      text: `How can I help you today? (Aaj main aapki kaise madad kar sakta hoon?)`
    });
  }

  // ✅ generate once per session
  getUserId(): string {
    let userId = sessionStorage.getItem('user_id');

    if (!userId) {
      userId = crypto.randomUUID();
      sessionStorage.setItem('user_id', userId);
    }

    return userId;
  }

  // 🎤 Voice Input
  // 🎤 Voice Input
  startVoiceInput() {

    // browser compatibility fix
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    // agar browser support nahi karta
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser. Use Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";   // Hindi voice
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;

      console.log("Voice Input:", text);

      this.userText = text;
      this.send();
    };

    recognition.onerror = (err: any) => {
      console.log("Voice error:", err);
    };

    recognition.start();
  }


}
