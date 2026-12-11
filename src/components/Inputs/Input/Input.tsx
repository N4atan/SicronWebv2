import { useId, type InputHTMLAttributes } from 'react';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './Input.css';

type Option = string | { label: string; value: string | number };

interface InputProps extends InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> {
    variant?: 'default' | 'text-area' | 'selection';
    styleDefault?: 'default' | 'outline-border';
    label?: string;
    icon?: IconDefinition;
    sizeStyle?: 'default' | 'compact';
    options?: readonly Option[];
    errorMessage?: string;
}

type FieldProps = Omit<InputProps, 'label' | 'sizeStyle' | 'variant' | 'errorMessage'>;

const SelectionInput = ({ options, placeholder, styleDefault: _styleDefault, icon: _icon, value, ...rest }: FieldProps) => (
    <select
        className='select-field borders'
        // Sem valor definido, mostra o placeholder (opção vazia).
        value={value ?? ''}
        {...rest}
    >
        {placeholder && (
            <option value="" disabled hidden>
                {placeholder}
            </option>
        )}
        {options?.map((option) => {
            const optionValue = typeof option === 'object' ? option.value : option;
            const optionLabel = typeof option === 'object' ? option.label : option;
            return (
                <option key={optionValue} value={optionValue}>
                    {optionLabel}
                </option>
            )
        })}
    </select>
)

const TextArea = ({ styleDefault: _styleDefault, icon: _icon, options: _options, value, ...rest }: FieldProps) => (
    <textarea
        className='text-area-field borders'
        value={value ?? ''}
        {...rest}
    />
);

const DefaultInputField = ({ styleDefault, icon, options: _options, value, ...rest }: FieldProps) => (
    <div className={`input-icon-container ${styleDefault === 'outline-border' ? 'outline-border' : 'borders'}`}>
        {icon && <FontAwesomeIcon icon={icon} className='input-icon' aria-hidden="true" />}

        <input
            className='input-field'
            value={value ?? ''}
            {...rest}
        />
    </div>
)

/** Campo de formulário com label, ícone opcional e mensagem de erro. */
export default function Input({ label, sizeStyle, variant, errorMessage, id, ...rest }: InputProps) {
    const generatedId = useId();
    const fieldId = id || generatedId;
    const errorId = `${fieldId}-error`;

    const fieldProps: FieldProps = {
        ...rest,
        id: fieldId,
        'aria-invalid': errorMessage ? true : undefined,
        'aria-describedby': errorMessage ? errorId : undefined,
    };

    return (
        <div className={`container-input ${sizeStyle || 'default'}`}>
            {label && <label htmlFor={fieldId}>{label}</label>}

            {variant === 'text-area' && <TextArea {...fieldProps} />}
            {variant === 'selection' && <SelectionInput {...fieldProps} />}
            {(!variant || variant === 'default') && <DefaultInputField {...fieldProps} />}

            {errorMessage && (
                <p id={errorId} className="input-error-message">{errorMessage}</p>
            )}
        </div>
    );
}
