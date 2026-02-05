import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MessageItem } from '../components/MessageItem';
import type { ChatMessage } from '../api';

describe('MessageItem Component', () => {
    const mockMsg: ChatMessage = {
        role: 'bot',
        content: 'Hello, I am an AI.',
        citations: ['https://example.com']
    };

    it('renders bot message content correctly', () => {
        render(<MessageItem msg={mockMsg} modelName="Test-Model" />);
        expect(screen.getByText(/Hello, I am an AI/i)).toBeInTheDocument();
    });

    it('renders user message content correctly', () => {
        const userMsg: ChatMessage = { role: 'user', content: 'What is Powerede?' };
        render(<MessageItem msg={userMsg} modelName="Test-Model" />);
        expect(screen.getByText(/What is Powerede\?/i)).toBeInTheDocument();
        expect(screen.getByText(/USER • YOU/i)).toBeInTheDocument();
    });

    it('shows citations when present', () => {
        render(<MessageItem msg={mockMsg} modelName="Test-Model" />);
        expect(screen.getByText(/Source: https:\/\/example.com/i)).toBeInTheDocument();
    });

    it('calls onExport when export button is clicked', () => {
        const onExport = vi.fn();
        render(<MessageItem msg={mockMsg} modelName="Test-Model" onExport={onExport} />);

        const exportBtn = screen.getByTitle(/Export/i);
        fireEvent.click(exportBtn);

        expect(onExport).toHaveBeenCalled();
    });

    it('toggles menu when dots are clicked', () => {
        render(<MessageItem msg={mockMsg} modelName="Test-Model" />);

        const moreBtn = screen.getByTitle(/More actions/i);
        fireEvent.click(moreBtn);

        expect(screen.getByText(/Send by Email/i)).toBeInTheDocument();
    });
});
