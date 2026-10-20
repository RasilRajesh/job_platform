import React from 'react';
import { Check } from 'lucide-react';

export default function Stepper({
    steps = [],
    currentStep = 1,
    onStepClick,
    className = ''
}) {
    return (
        <div className={`stepper-container ${className}`.trim()} style={{ width: '100%', margin: '20px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative' }}>
                {steps.map((step, index) => {
                    const stepNumber = index + 1;
                    const isCompleted = stepNumber < currentStep;
                    const isCurrent = stepNumber === currentStep;
                    const isClickable = onStepClick && stepNumber <= currentStep;

                    return (
                        <React.Fragment key={step.id || stepNumber}>
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    cursor: isClickable ? 'pointer' : 'default',
                                    zIndex: 2,
                                    flex: 1
                                }}
                                onClick={() => isClickable && onStepClick(stepNumber)}
                            >
                                <div
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '14px',
                                        fontWeight: 600,
                                        transition: 'all 0.25s ease',
                                        background: isCompleted
                                            ? 'var(--success)'
                                            : isCurrent
                                            ? 'var(--primary)'
                                            : 'var(--bg-subtle)',
                                        color: isCompleted || isCurrent ? '#ffffff' : 'var(--text-muted)',
                                        border: isCompleted
                                            ? '2px solid var(--success)'
                                            : isCurrent
                                            ? '2px solid var(--primary)'
                                            : '2px solid var(--border)',
                                        boxShadow: isCurrent ? '0 0 0 4px var(--primary-soft)' : 'none'
                                    }}
                                >
                                    {isCompleted ? <Check size={18} strokeWidth={2.5} /> : stepNumber}
                                </div>
                                <span
                                    style={{
                                        marginTop: '8px',
                                        fontSize: '12px',
                                        fontWeight: isCurrent ? 700 : 500,
                                        color: isCurrent ? 'var(--primary)' : isCompleted ? 'var(--text)' : 'var(--text-muted)',
                                        textAlign: 'center',
                                        maxWidth: '100px',
                                        lineHeight: 1.2
                                    }}
                                >
                                    {step.title}
                                </span>
                            </div>
                            {index < steps.length - 1 && (
                                <div
                                    style={{
                                        flex: 1,
                                        height: '2px',
                                        background: stepNumber < currentStep ? 'var(--success)' : 'var(--border)',
                                        margin: '0 -10px 24px -10px',
                                        zIndex: 1,
                                        transition: 'background 0.3s ease'
                                    }}
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
}
