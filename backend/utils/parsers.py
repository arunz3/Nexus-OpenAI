import io
from pypdf import PdfReader
from docx import Document
from pptx import Presentation

def parse_file_content(filename: str, content_bytes: bytes, mime_type: str = "") -> str:
    """
    Extracts text from binary file content based on extension.
    """
    text_content = ""
    filename = filename.lower()
    
    try:
        if filename.endswith(('.txt', '.md')):
            text_content = content_bytes.decode('utf-8', errors='ignore')
            
        elif filename.endswith('.pdf'):
            pdf_reader = PdfReader(io.BytesIO(content_bytes))
            for page in pdf_reader.pages:
                text_content += page.extract_text() + "\n"
                
        elif filename.endswith('.docx'):
            doc = Document(io.BytesIO(content_bytes))
            text_content = "\n".join([para.text for para in doc.paragraphs])
            
        elif filename.endswith('.pptx'):
            ppt = Presentation(io.BytesIO(content_bytes))
            for slide in ppt.slides:
                for shape in slide.shapes:
                    if hasattr(shape, "text"):
                        text_content += shape.text + "\n"
        
        elif filename.endswith('.xlsx'):
            import openpyxl
            wb = openpyxl.load_workbook(io.BytesIO(content_bytes), data_only=True)
            for sheet in wb.worksheets:
                text_content += f"Sheet: {sheet.title}\n"
                for row in sheet.iter_rows(values_only=True):
                    row_text = " | ".join([str(cell) for cell in row if cell is not None])
                    if row_text.strip():
                        text_content += row_text + "\n"
        
        else:
            # Fallback for unknown types (or just return empty if we don't want to index garbage)
            pass

    except Exception as e:
        print(f"Error parsing file {filename}: {e}")
        return ""

    return text_content

def chunk_text(text: str, chunk_size: int = 4000, overlap: int = 500) -> list[str]:
    """
    Splits text into chunks of approximately chunk_size characters with overlap.
    """
    if not text:
        return []
        
    chunks = []
    start = 0
    text_len = len(text)
    
    while start < text_len:
        end = start + chunk_size
        
        # If we are not at the end of text, try to find a natural break point (newline or space)
        if end < text_len:
            # Look for last newline in the chunk
            last_newline = text.rfind('\n', start, end)
            if last_newline != -1 and last_newline > start + chunk_size // 2:
                end = last_newline + 1
            else:
                # Look for last space
                last_space = text.rfind(' ', start, end)
                if last_space != -1 and last_space > start + chunk_size // 2:
                    end = last_space + 1
        
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        
        start = end - overlap
        
        # Prevent infinite loops if overlap is too big or no progress made
        if start >= end:
            start = end
            
    return chunks
