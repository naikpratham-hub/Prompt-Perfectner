import { FeedbackItem, ModelType } from '../types';

const FEEDBACK_STORAGE_KEY = 'promptFeedback';

/**
 * Logs user feedback for a specific prompt to localStorage.
 * @param promptText - The refined prompt text.
 * @param feedback - The type of feedback, 'like' or 'dislike'.
 * @param modelType - The AI model type for which the prompt was generated.
 */
export const logFeedback = (promptText: string, feedback: 'like' | 'dislike', modelType: ModelType): void => {
  try {
    const storedFeedbackRaw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    const existingFeedback: FeedbackItem[] = storedFeedbackRaw ? JSON.parse(storedFeedbackRaw) : [];

    const newFeedbackItem: FeedbackItem = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      promptText,
      feedback,
      modelType,
    };

    // Prepend the new feedback to the array
    const updatedFeedback = [newFeedbackItem, ...existingFeedback];

    localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(updatedFeedback));
  } catch (error) {
    console.error("Failed to save feedback to localStorage", error);
  }
};

/**
 * Retrieves and parses all feedback items from localStorage.
 * @returns An array of FeedbackItem objects, or an empty array if none are found or an error occurs.
 */
export const getFeedbackData = (): FeedbackItem[] => {
  try {
    const storedFeedbackRaw = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    return storedFeedbackRaw ? JSON.parse(storedFeedbackRaw) : [];
  } catch (error) {
    console.error("Failed to retrieve or parse feedback from localStorage", error);
    return [];
  }
};
