import json
import os
import time
from typing import List, Dict
import openai
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient
from azure.search.documents.models import VectorizedQuery
from core.config import settings
from models.schemas import ChatResponse, SessionSummary, Message

# Simple File-Based History (Refactored)
HISTORY_FILE = "history_store.json"

class HistoryService:
    def __init__(self):
        self._load()

    def _load(self):
        if not os.path.exists(HISTORY_FILE):
            self.data = {"sessions": {}, "meta": {}}
        else:
            try:
                with open(HISTORY_FILE, "r") as f:
                    self.data = json.load(f)
            except:
                self.data = {"sessions": {}, "meta": {}}

    def _save(self):
        with open(HISTORY_FILE, "w") as f:
            json.dump(self.data, f)

    def save_message(self, session_id: str, role: str, content: str, citations: List[str] = None, temporary: bool = False):
        if session_id not in self.data["sessions"]:
            self.data["sessions"][session_id] = []
        
        self.data["sessions"][session_id].append({
            "role": role, 
            "content": content, 
            "citations": citations or []
        })
        
        if temporary:
            return

        # Meta update
        if session_id not in self.data["meta"]:
            title = " ".join(content.split()[:5]) if role == "user" else "New Chat"
            self.data["meta"][session_id] = {"id": session_id, "title": title, "updated_at": time.time()}
        else:
            self.data["meta"][session_id]["updated_at"] = time.time()
        self._save()

    def get_history(self) -> List[SessionSummary]:
        sessions = list(self.data["meta"].values())
        return sorted(sessions, key=lambda x: x["updated_at"], reverse=True)

    def get_session_messages(self, session_id: str) -> List[Message]:
        return self.data["sessions"].get(session_id, [])

    def delete_session(self, session_id: str):
        self.data["sessions"].pop(session_id, None)
        self.data["meta"].pop(session_id, None)
        self._save()

    def clear_all_history(self):
        self.data = {"sessions": {}, "meta": {}}
        self._save()

history_service = HistoryService()

from services.servicenow import servicenow_service, ServiceNowService
from services.jira import jira_service, JiraService

class RagService:
    def __init__(self):
        self.oa_client = openai.AzureOpenAI(
            api_key=settings.AZURE_OPENAI_API_KEY,
            api_version=settings.AZURE_OPENAI_API_VERSION,
            azure_endpoint=settings.AZURE_OPENAI_ENDPOINT
        )
        if settings.AZURE_SEARCH_ENDPOINT and settings.AZURE_SEARCH_KEY:
            self.search_client = SearchClient(
                endpoint=settings.AZURE_SEARCH_ENDPOINT,
                index_name=settings.AZURE_SEARCH_INDEX_NAME,
                credential=AzureKeyCredential(settings.AZURE_SEARCH_KEY)
            )
        else:
            self.search_client = None

        self.tools = [
            {
                "type": "function",
                "function": {
                    "name": "create_servicenow_incident",
                    "description": "Create a new support incident in ServiceNow when the user reports an issue or needs help.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "short_description": {"type": "string", "description": "A brief summary of the issue."},
                            "description": {"type": "string", "description": "A detailed description of the problem."},
                            "urgency": {"type": "string", "enum": ["1", "2", "3"], "description": "1=High, 2=Medium, 3=Low"},
                            "impact": {"type": "string", "enum": ["1", "2", "3"], "description": "1=High, 2=Medium, 3=Low"}
                        },
                        "required": ["short_description", "description"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "get_servicenow_incident_status",
                    "description": "Get the current status of a ServiceNow incident using its incident number (e.g., INC0010001).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "number": {"type": "string", "description": "The incident number."}
                        },
                        "required": ["number"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "search_servicenow_kb",
                    "description": "Search for knowledge base articles in ServiceNow to find solutions to problems.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "query": {"type": "string", "description": "The search term or question to find in the KB."}
                        },
                        "required": ["query"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "search_servicenow_catalog",
                    "description": "Search for items in the ServiceNow Service Catalog (e.g., laptops, software, access).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "query": {"type": "string", "description": "The search term for the catalog item."}
                        },
                        "required": ["query"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "order_servicenow_item",
                    "description": "Order a specific item from the ServiceNow Service Catalog.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "item_sys_id": {"type": "string", "description": "The sys_id of the catalog item to order."},
                            "variables": {"type": "object", "description": "Additional variables/options for the order (optional)."}
                        },
                        "required": ["item_sys_id"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "get_servicenow_catalogs",
                    "description": "List all available Service Catalogs in ServiceNow.",
                    "parameters": {"type": "object", "properties": {}}
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "get_servicenow_catalog_categories",
                    "description": "List categories within a specific ServiceNow Service Catalog.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "catalog_sys_id": {"type": "string", "description": "The sys_id of the catalog (optional)."}
                        }
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "create_servicenow_catalog",
                    "description": "Create a new top-level Service Catalog (Admin operation).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "title": {"type": "string", "description": "The title of the new catalog."},
                            "description": {"type": "string", "description": "A description of the catalog (optional)."}
                        },
                        "required": ["title"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "create_servicenow_catalog_item",
                    "description": "Create a new catalog item in the ServiceNow Service Catalog (Admin operation).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string", "description": "The name of the new catalog item."},
                            "short_description": {"type": "string", "description": "Brief description of the item."},
                            "catalog_sys_id": {"type": "string", "description": "The sys_id of the catalog it belongs to (optional)."},
                            "category_sys_id": {"type": "string", "description": "The sys_id of the category it belongs to (optional)."}
                        },
                        "required": ["name", "short_description"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "get_servicenow_item_options",
                    "description": "Get the available variables, questions, and options for a specific ServiceNow Service Catalog item. Use this before ordering an item to know what fields are required.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "item_sys_id": {"type": "string", "description": "The sys_id of the catalog item."}
                        },
                        "required": ["item_sys_id"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "create_jira_issue",
                    "description": "Create a new issue/ticket in Jira.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "project_key": {"type": "string", "description": "The project key (e.g., 'PROJ', 'KAN')."},
                            "summary": {"type": "string", "description": "Summary/Title of the issue."},
                            "description": {"type": "string", "description": "Detailed description of the issue."},
                            "issue_type": {"type": "string", "description": "Type of issue (Task, Bug, Story). Default is Task.", "default": "Task"}
                        },
                        "required": ["project_key", "summary", "description"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "search_jira_issues",
                    "description": "Search for Jira issues using JQL.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "jql": {"type": "string", "description": "JQL query string (e.g., 'project = PROJ AND status = Open')."}
                        },
                        "required": ["jql"]
                    }
                }
            }
        ]

    def process_chat(self, query: str, session_id: str, temporary: bool = False, sn_auth: dict = None, jira_auth: dict = None, language: str = "en"):
        print(f"INFO: Processing Chat Query: '{query}' (Session: {session_id}) [Temp: {temporary}] [Lang: {language}]")
        # 1. Save User Request (Skip if temporary, no wait, save to memory if temporary)
        history_service.save_message(session_id, "user", query, temporary=temporary)
        
        citations = []
        context = ""

        # Initialize ServiceNow service (dynamic or static)
        if sn_auth:
            sn_service = ServiceNowService(
                instance_url=sn_auth.get("instance"),
                username=sn_auth.get("username"),
                password=sn_auth.get("password")
            )
        else:
            sn_service = servicenow_service
            
        if jira_auth:
            j_service = JiraService(
                instance_url=jira_auth.get("instance"),
                username=jira_auth.get("username"),
                api_token=jira_auth.get("api_token")
            )
        else:
            j_service = jira_service
        
        # 2. RAG Retrieval
        if self.search_client:
            try:
                print("INFO: Searching Knowledge Base...")
                emb_res = self.oa_client.embeddings.create(
                    model=settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT, 
                    input=query
                )
                vec = emb_res.data[0].embedding
                
                vq = VectorizedQuery(vector=vec, k_nearest_neighbors=5, fields="contentVector")
                results = list(self.search_client.search(
                    search_text=query,
                    vector_queries=[vq],
                    select=["content", "source_url", "title"],
                    top=5
                ))
                
                
                for res in results:
                    text = res.get('content', '')
                    title = res.get('title', 'Unknown')
                    if text:
                        context += f"DOC: {title}\nTEXT:\n{text}\n\n"
                    
                    url = res.get("source_url")
                    if url and url not in citations:
                        citations.append(url)
            except Exception as e:
                print(f"RAG Error: {e}")

        # 3. Generate Answer (with Tool Support)
        # 3. Generate Answer (with Tool Support)
        system_prompt = (
            f"You are a helpful Powerede GenAI Assistant. "
            f"You MUST respond in the following language: {language}. "
            "Use the provided context to answer the user's question. "
            "You can also perform ServiceNow operations using your tools if the user requests them.\n"
            "IMPORTANT: Do NOT include full URLs or links (starting with http) directly in your text response. "
            "The system will automatically display relevant links as 'Source' buttons below your message. "
            "If you perform an action or find a document, simply mention it and the user can find the link in the Sources section."
        )
        if context:
            system_prompt += f"\n\nCONTEXT:\n{context}"
        
        messages = [{"role": "system", "content": system_prompt}]
        
        # History Context (Last 10 messages)
        full_hist = history_service.get_session_messages(session_id)
        for m in full_hist[-10:]:
             role = "assistant" if m["role"] == "bot" else m["role"]
             if role not in ["user", "assistant", "system", "developer"]:
                 role = "user"
             messages.append({"role": role, "content": m["content"]})

        # Initial call to check for tools
        try:
            comp = self.oa_client.chat.completions.create(
                model=settings.AZURE_OPENAI_CHAT_DEPLOYMENT,
                messages=messages,
                tools=self.tools,
                tool_choice="auto",
                max_completion_tokens=4096
            )
            response_message = comp.choices[0].message
            tool_calls = response_message.tool_calls
            
            if tool_calls:
                print(f"INFO: Handling {len(tool_calls)} tool calls...")
                messages.append(response_message)
                
                tool_citations = []
                for tool_call in tool_calls:
                    function_name = tool_call.function.name
                    function_args = json.loads(tool_call.function.arguments)
                    
                    print(f"INFO: Calling Tool: {function_name}")
                    if function_name == "create_servicenow_incident":
                        res = sn_service.create_incident(**function_args)
                    elif function_name == "get_servicenow_incident_status":
                        res = sn_service.get_incident_status(**function_args)
                    elif function_name == "get_servicenow_catalogs":
                        res = sn_service.list_service_catalogs()
                    elif function_name == "get_servicenow_catalog_categories":
                        res = sn_service.list_categories(**function_args)
                    elif function_name == "search_servicenow_kb":
                        res = sn_service.search_kb(**function_args)
                    elif function_name == "search_servicenow_catalog":
                        res = sn_service.search_catalog_items(**function_args)
                    elif function_name == "order_servicenow_item":
                        res = sn_service.order_catalog_item(**function_args)
                    elif function_name == "get_servicenow_item_options":
                        res = sn_service.get_catalog_item_variables(**function_args)
                    elif function_name == "create_servicenow_catalog_item":
                        res = sn_service.create_catalog_item(**function_args)
                    elif function_name == "create_servicenow_catalog":
                        res = sn_service.create_service_catalog(**function_args)
                    elif function_name == "create_jira_issue":
                        res = j_service.create_issue(**function_args)
                    elif function_name == "search_jira_issues":
                        res = j_service.search_issues(**function_args)
                    else:
                        res = {"error": "Invalid tool call"}
                    
                    # Extract links for citations
                    if isinstance(res, dict):
                        if res.get("link"):
                            if res["link"] not in tool_citations:
                                tool_citations.append(res["link"])
                        if res.get("articles"):
                            for art in res["articles"]:
                                if art.get("link") and art["link"] not in tool_citations:
                                    tool_citations.append(art["link"])
                        if res.get("items"):
                            for item in res["items"]:
                                if item.get("link") and item["link"] not in tool_citations:
                                    tool_citations.append(item["link"])

                    messages.append({
                        "tool_call_id": tool_call.id,
                        "role": "tool",
                        "name": function_name,
                        "content": json.dumps(res)
                    })
                
                # If tool was called, we prioritize tool citations and discard RAG ones 
                if tool_citations:
                    citations = tool_citations

                # Second call to get final answer
                final_comp = self.oa_client.chat.completions.create(
                    model=settings.AZURE_OPENAI_CHAT_DEPLOYMENT,
                    messages=messages
                )
                answer = final_comp.choices[0].message.content

                # Heuristic to clear RAG citations for generic greetings/short talk if no tool was used
                if not tool_calls and len(answer.split()) < 20:
                    greetings = ["hi", "hello", "hey", "how are you", "good morning", "good afternoon"]
                    if any(g in answer.lower() for g in greetings):
                        citations = []

            else:
                answer = response_message.content
                # If no tools called, also apply greeting check for direct responses
                if len(answer.split()) < 20:
                    greetings = ["hi", "hello", "hey", "how are you", "good morning", "good afternoon"]
                    if any(g in answer.lower() for g in greetings):
                        citations = []

        except Exception as e:
            # Handle max_tokens error by retrying with max_completion_tokens
            if "max_tokens" in str(e) and "max_completion_tokens" in str(e):
                print("INFO: Retrying with max_completion_tokens...")
                try:
                    comp = self.oa_client.chat.completions.create(
                        model=settings.AZURE_OPENAI_CHAT_DEPLOYMENT,
                        messages=messages,
                        tools=self.tools,
                        tool_choice="auto",
                        max_completion_tokens=4096
                    )
                    response_message = comp.choices[0].message
                    answer = response_message.content
                except Exception as e2:
                    print(f"OpenAI Retry Error: {e2}")
                    answer = f"I'm sorry, I'm having trouble connecting. Please try again."
            else:
                print(f"OpenAI Completion Error: {e}")
                answer = f"I'm sorry, I'm having trouble connecting. Please try again."

        # 4. Save Bot Response
        history_service.save_message(session_id, "bot", answer, citations, temporary=temporary)
        print(f"INFO: Generated Answer ({len(answer)} chars)")
        
        return ChatResponse(answer=answer, citations=citations, session_id=session_id)

    def process_chat_with_file(self, query: str, session_id: str, file_context: str, filename: str):
        print(f"INFO: Processing File Query: '{query}' [File: {filename}]")
        # 1. Save User Request
        history_service.save_message(session_id, "user", f"[Attached: {filename}] {query}")
        
        citations = []
        context = f"UPLOADED FILE: {filename}\nCONTENT:\n{file_context[:50000]}\n\n" # Limit to ~50k chars for now
        
        # 2. RAG Retrieval (Optional - mixing it in case they ask about general stuff too, but prioritized file)
        if self.search_client:
            try:
                emb_res = self.oa_client.embeddings.create(
                    model=settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT, 
                    input=query
                )
                vec = emb_res.data[0].embedding
                
                vq = VectorizedQuery(vector=vec, k_nearest_neighbors=3, fields="contentVector")
                results = list(self.search_client.search(
                    search_text=query,
                    vector_queries=[vq],
                    select=["content", "source_url", "title"],
                    top=3
                ))
                
                for res in results:
                    text = res.get('content', '')
                    title = res.get('title', 'Unknown')
                    if text:
                        context += f"ADDITIONAL CONTEXT (FROM KB): {title}\nTEXT:\n{text}\n\n"
                    
                    url = res.get("source_url")
                    if url and url not in citations:
                        citations.append(url)
            except Exception as e:
                print(f"RAG Error: {e}")

        # 3. Generate Answer
        system_prompt = (
            "You are a helpful Powerede GenAI Assistant. "
            "Use the provided context (prioritizing the uploaded file) to answer the user's question. "
            "If the answer is unknown, say so."
        )
        if context:
            system_prompt += f"\n\nCONTEXT:\n{context}"
        
        messages = [{"role": "system", "content": system_prompt}]
        
        # History Context
        full_hist = history_service.get_session_messages(session_id)
        for m in full_hist[-6:]: # Smaller history to save tokens
             role = "assistant" if m["role"] == "bot" else m["role"]
             if role not in ["user", "assistant", "system", "developer"]:
                 role = "user"
             messages.append({"role": role, "content": m["content"]})

        # Completion
        try:
            comp = self.oa_client.chat.completions.create(
                model=settings.AZURE_OPENAI_CHAT_DEPLOYMENT,
                messages=messages
            )
            answer = comp.choices[0].message.content
        except Exception as e:
            print(f"OpenAI Completion Error: {e}")
            answer = f"I'm sorry, I encountered an error processing your file. details: {e}"

        # 4. Save Bot Response
        history_service.save_message(session_id, "bot", answer, citations)
        
        return ChatResponse(answer=answer, citations=citations, session_id=session_id)

rag_service = RagService()
