import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ChatArea } from '../components/ChatArea';

describe('ChatArea Component', () => {
    const defaultProps = {
        messages: [],
        loading: false,
        query: '',
        setQuery: vi.fn(),
        onSend: vi.fn(),
        isSidebarOpen: true,
        onToggleSidebar: vi.fn(),
        isTemporary: false,
        onToggleTemporary: vi.fn(),
        onExport: vi.fn(),
        onRegenerate: vi.fn()
    };

    it('renders empty state correctly', () => {
        render(<ChatArea {...defaultProps} />);
        expect(screen.getByText(/Powerede GenAI Node/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Ask Powerede anything/i)).toBeInTheDocument();
    });

    it('shows "Incognito Mode" status when isTemporary is true', () => {
        render(<ChatArea {...defaultProps} isTemporary={true} />);
        expect(screen.getByText(/Incognito Mode/i)).toBeInTheDocument();
    });

    it('calls onToggleTemporary when ghost button is clicked', () => {
        render(<ChatArea {...defaultProps} />);
        const toggleBtn = screen.getByTitle(/Toggle Temporary Chat/i);
        fireEvent.click(toggleBtn);
        expect(defaultProps.onToggleTemporary).toHaveBeenCalled();
    });

    it('renders messages when present', () => {
        const messages = [{ role: 'user', content: 'hello ai' } as const];
        render(<ChatArea {...defaultProps} messages={messages} />);
        expect(screen.getByText(/hello ai/i)).toBeInTheDocument();
    });

    it('shows loading state with "Searching" text', () => {
        const messages = [{ role: 'user', content: 'hello ai' } as const];
        render(<ChatArea {...defaultProps} messages={messages} loading={true} />);
        expect(screen.getByText(/Thinking/i)).toBeInTheDocument();
    });
});
