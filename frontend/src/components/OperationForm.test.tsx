import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OperationForm } from './OperationForm';

describe('OperationForm', () => {
  test('renders with parent value', () => {
    render(
      <OperationForm
        parentValue={10}
        onSubmit={async () => {}}
        onCancel={() => {}}
      />,
    );
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  test('rejects division by zero locally', async () => {
    const onSubmit = jest.fn();
    render(
      <OperationForm
        parentValue={5}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText('operation'), { target: { value: '/' } });
    fireEvent.change(screen.getByPlaceholderText('number'), { target: { value: '0' } });
    fireEvent.click(screen.getByText('Reply'));

    await waitFor(() => {
      expect(screen.getByText('Cannot divide by zero')).toBeInTheDocument();
    });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits valid operation', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(
      <OperationForm
        parentValue={5}
        onSubmit={onSubmit}
        onCancel={() => {}}
      />,
    );

    fireEvent.change(screen.getByLabelText('operation'), { target: { value: '*' } });
    fireEvent.change(screen.getByPlaceholderText('number'), { target: { value: '4' } });
    fireEvent.click(screen.getByText('Reply'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith('*', 4);
    });
  });

  test('cancel triggers callback', () => {
    const onCancel = jest.fn();
    render(
      <OperationForm
        parentValue={5}
        onSubmit={async () => {}}
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalled();
  });
});
