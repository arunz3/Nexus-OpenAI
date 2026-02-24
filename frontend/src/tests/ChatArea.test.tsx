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
        onRegenerate: vi.fn(),
        isLight: true
    };

    it('renders empty state correctly', () => {
        render(<ChatArea {...defaultProps} />);
        expect(screen.getByText(/Nexus AI/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Ask Nexus AI anything/i)).toBeInTheDocument();
    });

    it('shows "Temp Chat" status when isTemporary is true', () => {
        render(<ChatArea {...defaultProps} isTemporary={true} />);
        expect(screen.getByText(/Temp Chat/i)).toBeInTheDocument();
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
