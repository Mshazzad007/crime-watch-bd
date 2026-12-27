import { Check, MapPin, Calendar, FileText, Paperclip, CheckCircle2 } from 'lucide-react'

const STEP_ICONS = {
  location: MapPin,
  time: Calendar,
  details: FileText,
  evidence: Paperclip,
  review: CheckCircle2,
}

export default function FormStepper({ steps, currentStep, onStepClick, maxStepReached }) {
  return (
    <nav className="rf-stepper" aria-label="ফর্মের ধাপসমূহ">
      <div className="rf-stepper-progress-bar" aria-hidden="true">
        <div
          className="rf-stepper-progress-fill"
          style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
        />
      </div>

      <ol className="rf-stepper-list">
        {steps.map((step, index) => {
          const stepNumber = index + 1
          const isActive = stepNumber === currentStep
          const isCompleted = stepNumber < currentStep
          const isAccessible = stepNumber <= maxStepReached
          const IconComponent = STEP_ICONS[step.id] || FileText

          return (
            <li
              key={step.id}
              className={`rf-stepper-item ${isActive ? 'is-active' : ''} ${
                isCompleted ? 'is-completed' : ''
              } ${!isAccessible ? 'is-disabled' : ''}`}
            >
              <button
                type="button"
                className="rf-stepper-button"
                disabled={!isAccessible}
                onClick={() => onStepClick(stepNumber)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`ধাপ ${stepNumber}: ${step.label}${
                  isCompleted ? ' (সম্পন্ন)' : isActive ? ' (বর্তমান ধাপ)' : ''
                }`}
              >
                <span className="rf-step-badge">
                  {isCompleted ? (
                    <Check size={16} strokeWidth={2.8} aria-hidden="true" />
                  ) : (
                    <span className="rf-step-num">{stepNumber}</span>
                  )}
                </span>
                <span className="rf-step-text">
                  <span className="rf-step-title">{step.label}</span>
                </span>
                <IconComponent className="rf-step-icon-mobile" size={16} aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
