import { useEffect, useRef, useState } from 'react';
import {
  CalendarBlank,
  CheckCircle,
  Clock,
  Image,
  Lock,
  MagnifyingGlass,
  MapPin,
  Package,
  Sparkle,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { submitReport } from '../services/api.js';

const ITEM_CATEGORIES = [
  'Electronics',
  'Wallets & IDs',
  'Keys',
  'Bags & Backpacks',
  'Clothing & Accessories',
  'Books & Stationery',
  'Water Bottles',
  'Other',
];

const CAMPUS_LOCATIONS = [
  'Main Library',
  'Student Union',
  'Engineering Building',
  'Science Hall',
  'Campus Cafeteria',
  'Sports Complex',
  'Lecture Hall Complex',
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function createInitialFields() {
  return {
    itemName: '',
    category: '',
    description: '',
    location: '',
    incidentDate: '',
    approximateTime: '',
    uniqueDetails: '',
    privateClues: '',
  };
}

/**
 * Responsive Lost or Found item intake form with deep navy surfaces,
 * royal blue / teal mode accents, and amber private clue protection.
 */
export default function ReportForm({
  mode,
  onSwitchMode,
  onClose,
  onReportSubmitted,
}) {
  const isFound = mode === 'found';
  const fileInputRef = useRef(null);

  const [fields, setFields] = useState(createInitialFields);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  useEffect(() => {
    setErrors({});
    setSubmitError('');
    setSubmittedResult(null);
  }, [mode]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  function handleFieldChange(name, value) {
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  }

  function handleImageSelect(file) {
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Upload failed. Choose a JPG, PNG, WEBP, or GIF image.',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Upload failed. The file is over 5 MB.',
      }));
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.image;
      return next;
    });
  }

  function clearImage() {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function validateClientForm() {
    const nextErrors = {};
    if (fields.itemName.trim().length < 2) {
      nextErrors.itemName = 'Enter an item name of at least 2 characters.';
    }
    if (!fields.category) {
      nextErrors.category = 'Select an item category.';
    }
    if (fields.description.trim().length < 10) {
      nextErrors.description =
        'Provide a description of at least 10 characters.';
    }
    if (fields.location.trim().length < 2) {
      nextErrors.location = isFound
        ? 'Enter where you found the item.'
        : 'Enter the campus location where it was lost.';
    }
    if (!fields.incidentDate) {
      nextErrors.incidentDate = isFound
        ? 'Select the date it was found.'
        : 'Select the date it was lost.';
    }
    if (!fields.approximateTime) {
      nextErrors.approximateTime = 'Enter the approximate time.';
    }
    if (!isFound && fields.uniqueDetails.trim().length < 5) {
      nextErrors.uniqueDetails =
        'Describe unique identifying details of at least 5 characters.';
    }
    if (isFound && fields.privateClues.trim().length < 5) {
      nextErrors.privateClues =
        'Enter private verification clues of at least 5 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    setSubmittedResult(null);

    if (!validateClientForm()) {
      return;
    }

    const payload = new FormData();
    payload.append('itemName', fields.itemName.trim());
    payload.append('category', fields.category);
    payload.append('description', fields.description.trim());
    payload.append('location', fields.location.trim());
    payload.append('incidentDate', fields.incidentDate);
    payload.append('approximateTime', fields.approximateTime);

    if (isFound) {
      payload.append('privateClues', fields.privateClues.trim());
    } else {
      payload.append('uniqueDetails', fields.uniqueDetails.trim());
    }

    if (imageFile) {
      payload.append('image', imageFile);
    }

    setIsSubmitting(true);
    try {
      const response = await submitReport(mode, payload);
      setSubmittedResult(response);
      setFields(createInitialFields());
      clearImage();
      setErrors({});
      if (onReportSubmitted) {
        await onReportSubmitted(response.report);
      }
    } catch (err) {
      if (err.fields && Object.keys(err.fields).length > 0) {
        setErrors((prev) => ({ ...prev, ...err.fields }));
      }
      setSubmitError(err.message || 'Submission failed. Check your input and retry.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputBaseClass =
    'body-6 w-full rounded-xl border bg-[#060B16] px-3 py-2 text-[#F8FAFC] placeholder-[#64748B] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2';

  return (
    <section
      id="report-form-section"
      className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12 sm:px-8"
    >
      <div className="rr-card-glow rounded-3xl border border-[#1C2E4F] bg-[#0C1526] p-4 sm:p-6">
        {/* Form Header */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#1C2E4F] bg-[#12203A] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                isFound
                  ? 'border-[#14B8A6]/40 bg-[#14B8A6]/15 text-[#2DD4BF]'
                  : 'border-[#3B82F6]/40 bg-[#2563EB]/20 text-[#22D3EE]'
              }`}
            >
              {isFound ? <Package size={20} /> : <MagnifyingGlass size={20} />}
            </div>
            <div>
              <h2 className="heading-6 text-[#F8FAFC]">
                {isFound ? 'Report a found item' : 'Report a lost item'}
              </h2>
              <p className="caption-2 text-[#94A3B8]">
                {isFound
                  ? 'Log a found item while keeping private verification clues hidden.'
                  : 'Provide details and identifying marks to match against found items.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex rounded-xl border border-[#1C2E4F] bg-[#060B16] p-1">
              <button
                type="button"
                onClick={() => onSwitchMode('lost')}
                className={`button-xsm rounded-lg px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98] ${
                  !isFound
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Lost item
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('found')}
                className={`button-xsm rounded-lg px-3 py-2 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] active:scale-[0.98] ${
                  isFound
                    ? 'bg-[#14B8A6] text-[#042F2E]'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                Found item
              </button>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close report form"
                className="rounded-xl border border-[#1C2E4F] bg-[#0C1526] p-2 text-[#94A3B8] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#294270] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Success Message (Teal) */}
        {submittedResult && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#14B8A6]/40 bg-[#14B8A6]/10 p-4">
            <CheckCircle
              size={20}
              weight="fill"
              className="mt-0.5 shrink-0 text-[#2DD4BF]"
            />
            <div className="flex-1">
              <p className="body-4 text-[#F8FAFC]">{submittedResult.message}</p>
              <p className="caption-4 mt-1 text-[#CBD5E1]">
                Report ID:{' '}
                <span className="font-mono text-[#2DD4BF]">
                  {submittedResult.report?.id}
                </span>{' '}
                for {submittedResult.report?.itemName}.
              </p>
              {submittedResult.report?.aiStatus &&
                submittedResult.report.aiStatus !== 'not_provided' && (
                  <p
                    className={`caption-4 mt-1 ${
                      submittedResult.report.aiStatus === 'completed'
                        ? 'text-[#22D3EE]'
                        : 'text-[#FBBF24]'
                    }`}
                  >
                    {submittedResult.report.aiStatus === 'completed'
                      ? 'Gemini visual attributes stored privately on backend.'
                      : submittedResult.report.aiStatus === 'not_configured'
                        ? 'Image saved without Gemini analysis because the backend API key is not configured.'
                        : 'Image saved without Gemini analysis because the service was unavailable.'}
                  </p>
                )}
            </div>
          </div>
        )}

        {/* Global Submit Error */}
        {submitError && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-300">
            <WarningCircle size={20} weight="fill" className="mt-0.5 shrink-0" />
            <span className="body-5">{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          {/* Item Name & Category */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="itemName" className="title-4 mb-2 block text-[#F8FAFC]">
                Item name *
              </label>
              <input
                id="itemName"
                type="text"
                value={fields.itemName}
                onChange={(e) => handleFieldChange('itemName', e.target.value)}
                placeholder={
                  isFound
                    ? 'For example, Silver MacBook Pro 14'
                    : 'For example, Black Sony Headphones'
                }
                className={`${inputBaseClass} ${
                  errors.itemName
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
                }`}
              />
              {errors.itemName && (
                <p className="caption-4 mt-1 text-rose-400">{errors.itemName}</p>
              )}
            </div>

            <div>
              <label htmlFor="category" className="title-4 mb-2 block text-[#F8FAFC]">
                Item category *
              </label>
              <select
                id="category"
                value={fields.category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                className={`${inputBaseClass} ${
                  errors.category
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
                }`}
              >
                <option value="">Select category</option>
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="caption-4 mt-1 text-rose-400">{errors.category}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="title-4 mb-2 block text-[#F8FAFC]">
              Item description *
            </label>
            <textarea
              id="description"
              rows={3}
              value={fields.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Color, brand, size, sleeve or case, condition, and visible markings."
              className={`${inputBaseClass} ${
                errors.description
                  ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                  : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
              }`}
            />
            {errors.description && (
              <p className="caption-4 mt-1 text-rose-400">{errors.description}</p>
            )}
          </div>

          {/* Location, Date & Time */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="location"
                className="title-4 mb-2 flex items-center gap-2 text-[#F8FAFC]"
              >
                <MapPin size={16} className="text-[#22D3EE]" />
                <span>{isFound ? 'Found location *' : 'Campus location *'}</span>
              </label>
              <input
                id="location"
                type="text"
                list="campus-location-suggestions"
                value={fields.location}
                onChange={(e) => handleFieldChange('location', e.target.value)}
                placeholder="For example, Main Library 2F"
                className={`${inputBaseClass} ${
                  errors.location
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
                }`}
              />
              <datalist id="campus-location-suggestions">
                {CAMPUS_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
              {errors.location && (
                <p className="caption-4 mt-1 text-rose-400">{errors.location}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="incidentDate"
                className="title-4 mb-2 flex items-center gap-2 text-[#F8FAFC]"
              >
                <CalendarBlank size={16} className="text-[#22D3EE]" />
                <span>{isFound ? 'Found date *' : 'Lost date *'}</span>
              </label>
              <input
                id="incidentDate"
                type="date"
                value={fields.incidentDate}
                onChange={(e) =>
                  handleFieldChange('incidentDate', e.target.value)
                }
                className={`${inputBaseClass} ${
                  errors.incidentDate
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
                }`}
              />
              {errors.incidentDate && (
                <p className="caption-4 mt-1 text-rose-400">
                  {errors.incidentDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="approximateTime"
                className="title-4 mb-2 flex items-center gap-2 text-[#F8FAFC]"
              >
                <Clock size={16} className="text-[#22D3EE]" />
                <span>Approximate time *</span>
              </label>
              <input
                id="approximateTime"
                type="time"
                value={fields.approximateTime}
                onChange={(e) =>
                  handleFieldChange('approximateTime', e.target.value)
                }
                className={`${inputBaseClass} ${
                  errors.approximateTime
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
                }`}
              />
              {errors.approximateTime && (
                <p className="caption-4 mt-1 text-rose-400">
                  {errors.approximateTime}
                </p>
              )}
            </div>
          </div>

          {/* Photo Upload + Preview */}
          <div>
            <label className="title-4 mb-2 block text-[#F8FAFC]">
              Upload item photograph{' '}
              <span className="caption-4 text-[#94A3B8]">
                (Optional, JPG, PNG, WEBP, or GIF up to 5 MB)
              </span>
            </label>

            {!imagePreviewUrl ? (
              <label
                htmlFor="item-photo-input"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.files?.[0];
                  handleImageSelect(dropped);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#294270] bg-[#060B16] px-4 py-8 text-center transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#3B82F6] hover:bg-[#12203A]"
              >
                <Image size={28} className="text-[#22D3EE]" />
                <p className="body-5 mt-2 text-[#F8FAFC]">
                  Click to choose or drag and drop an image
                </p>
                <p className="caption-4 mt-1 text-[#94A3B8]">
                  Preview appears before submission
                </p>
              </label>
            ) : (
              <div className="flex flex-col gap-4 rounded-2xl border border-[#1C2E4F] bg-[#12203A] p-2 sm:flex-row sm:items-center">
                <img
                  src={imagePreviewUrl}
                  alt="Selected item preview"
                  className="h-36 w-full rounded-lg border border-[#294270] object-cover sm:w-44"
                />
                <div className="flex-1 p-2">
                  <p className="body-4 text-[#F8FAFC]">{imageFile?.name}</p>
                  <p className="caption-4 mt-1 font-mono text-[#94A3B8]">
                    {imageFile ? `${(imageFile.size / 1024).toFixed(1)} KB` : ''}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="button-sm rounded-lg border border-[#294270] bg-[#0C1526] px-3 py-2 text-[#CBD5E1] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] active:scale-[0.98]"
                    >
                      Replace photo
                    </button>
                    <button
                      type="button"
                      onClick={clearImage}
                      className="button-sm inline-flex items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-rose-300 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 active:scale-[0.98]"
                    >
                      <Trash size={14} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              id="item-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={(e) => handleImageSelect(e.target.files?.[0])}
            />

            {errors.image && (
              <p className="caption-4 mt-1 text-rose-400">{errors.image}</p>
            )}
          </div>

          {/* Unique Details (Lost) OR Private Identifying Clues (Found, Amber) */}
          {!isFound ? (
            <div>
              <label
                htmlFor="uniqueDetails"
                className="title-4 mb-2 flex items-center gap-2 text-[#F8FAFC]"
              >
                <Sparkle size={16} className="text-[#22D3EE]" />
                <span>Unique identifying details *</span>
              </label>
              <textarea
                id="uniqueDetails"
                rows={2}
                value={fields.uniqueDetails}
                onChange={(e) =>
                  handleFieldChange('uniqueDetails', e.target.value)
                }
                placeholder="Stickers, scratches, engraving, custom keychain, or lock screen wallpaper."
                className={`${inputBaseClass} ${
                  errors.uniqueDetails
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#1C2E4F] focus-visible:ring-[#3B82F6]'
                }`}
              />
              {errors.uniqueDetails && (
                <p className="caption-4 mt-1 text-rose-400">
                  {errors.uniqueDetails}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#F59E0B]/35 bg-[#18140C] p-4">
              <label
                htmlFor="privateClues"
                className="title-4 mb-2 flex flex-wrap items-center justify-between gap-2 text-[#F8FAFC]"
              >
                <span className="inline-flex items-center gap-2">
                  <Lock size={16} className="text-[#FBBF24]" />
                  Private identifying clues *
                </span>
                <span className="caption-4 rounded-lg border border-[#F59E0B]/35 bg-[#0C1526] px-2 py-1 text-[#FBBF24]">
                  Never displayed publicly
                </span>
              </label>
              <p className="caption-4 mb-3 text-[#CBD5E1]">
                Stored separately on the server for ownership verification.
                Public report cards hide this text.
              </p>
              <textarea
                id="privateClues"
                rows={2}
                value={fields.privateClues}
                onChange={(e) =>
                  handleFieldChange('privateClues', e.target.value)
                }
                placeholder="Name written inside cover, sticker beneath case, or items inside pocket."
                className={`${inputBaseClass} ${
                  errors.privateClues
                    ? 'border-rose-500/70 focus-visible:ring-rose-400/50'
                    : 'border-[#F59E0B]/35 focus-visible:ring-[#F59E0B]'
                }`}
              />
              {errors.privateClues && (
                <p className="caption-4 mt-1 text-rose-400">
                  {errors.privateClues}
                </p>
              )}
            </div>
          )}

          {/* Submit Row */}
          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="caption-4 text-[#94A3B8]">
              {isFound
                ? 'Private verification clues are stored separately and never shown publicly.'
                : 'Your report is checked against found items immediately upon submission.'}
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`button-md inline-flex items-center justify-center rounded-xl px-4 py-2.5 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
                isFound
                  ? 'bg-[#14B8A6] text-[#042F2E] hover:bg-[#2DD4BF] focus-visible:ring-[#14B8A6]'
                  : 'rr-btn-primary focus-visible:ring-[#3B82F6]'
              }`}
            >
              {isSubmitting
                ? 'Submitting report...'
                : isFound
                  ? 'Submit found report'
                  : 'Submit lost report'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
