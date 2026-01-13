import json
import os
import time
from typing import List, Dict, Optional

HISTORY_FILE = "history_store.json"

class HistoryManager:
    def __init__(self):
        self.file = HISTORY_FILE
        self._load()

    def _load(self):
        if not os.path.exists(self.file):
            self.data = {"sessions": {}, "meta": {}}
        else:
            try:
                with open(self.file, "r") as f:
                    self.data = json.load(f)
            except:
                self.data = {"sessions": {}, "meta": {}}

    def _save(self):
        with open(self.file, "w") as f:
            json.dump(self.data, f)

    def save_message(self, session_id: str, role: str, content: str, citations: List[str] = None):
        if session_id not in self.data["sessions"]:
            self.data["sessions"][session_id] = []
        
        msg = {
            "role": role,
            "content": content,
            "citations": citations or []
        }
        self.data["sessions"][session_id].append(msg)
        
        # Update Meta
        if session_id not in self.data["meta"]:
            title = " ".join(content.split()[:5]) if role == "user" else "New Chat"
            self.data["meta"][session_id] = {
                "id": session_id,
                "title": title,
                "updated_at": time.time()
            }
        else:
            self.data["meta"][session_id]["updated_at"] = time.time()
        
        self._save()

    def get_history(self) -> List[Dict]:
        sessions = list(self.data["meta"].values())
        return sorted(sessions, key=lambda x: x["updated_at"], reverse=True)

    def get_session_messages(self, session_id: str) -> List[Dict]:
        return self.data["sessions"].get(session_id, [])

    def delete_session(self, session_id: str):
        if session_id in self.data["sessions"]:
            del self.data["sessions"][session_id]
        if session_id in self.data["meta"]:
            del self.data["meta"][session_id]
        self._save()

history_store = HistoryManager()
