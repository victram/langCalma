// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChoiceView, WriteView, type Outcome } from '../src/components/Exercises';
import { Modal } from '../src/components/Modal';
import type { ChoiceExercise, WriteExercise } from '../src/types';

afterEach(cleanup);

describe('Modal', () => {
  it('es un diálogo, enfoca el primer control y se cierra con Esc', () => {
    const onClose = vi.fn<() => void>();
    render(
      <Modal label="Prueba" onClose={onClose}>
        <button>Primero</button>
        <button>Segundo</button>
      </Modal>,
    );
    expect(screen.getByRole('dialog', { name: 'Prueba' })).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Primero');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('el tabulador da la vuelta dentro de la ventana', () => {
    render(
      <Modal label="Prueba" onClose={() => {}}>
        <button>Primero</button>
        <button>Último</button>
      </Modal>,
    );
    screen.getByText('Último').focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement?.textContent).toBe('Primero');
  });
});

describe('ejercicios', () => {
  const choice: ChoiceExercise = {
    kind: 'choice',
    id: 't-c',
    section: 'aplicacion',
    tag: 'saludos',
    prompt: 'Hello',
    options: ['Hola', 'Adiós'],
    answer: 0,
    explain: 'Hello = hola.',
  };

  it('elegir: se puede responder con el teclado (1, 2…)', () => {
    const onDone = vi.fn<(o: Outcome) => void>();
    render(<ChoiceView ex={choice} outcome={null} onDone={onDone} bindSubmit={() => {}} />);
    fireEvent.keyDown(window, { key: '2' });
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ correct: false, given: 'Adiós', expected: 'Hola' }));
  });

  it('escribir: corrige con tolerancia y avisa de la errata', () => {
    const write: WriteExercise = {
      kind: 'write',
      id: 't-w',
      section: 'aplicacion',
      tag: 'saludos',
      prompt: 'Me llamo Ana.',
      accept: ['My name is Ana.', "I'm Ana."],
      explain: 'My name is…',
    };
    const onDone = vi.fn<(o: Outcome) => void>();
    let submit: (() => void) | null = null;
    render(<WriteView ex={write} outcome={null} onDone={onDone} bindSubmit={(f) => (submit = f)} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'My nmae is Ana' } });
    expect(submit).toBeTypeOf('function');
    submit!();
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ correct: true, typo: true }));
  });
});
