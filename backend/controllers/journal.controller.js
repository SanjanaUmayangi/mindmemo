import JournalEntry from '../models/JournalEntry.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import ErrorResponse from '../utils/errorResponse.js';
import { response } from 'express';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({model:"gemini-pro"});

//
const genAIAnalysis = async (content, wantsFeedback) => {
    if(!wantsFeedback) 
    {
        return {mood: 'netural', response: ''};  
    }
    try
    {
        const promt = `Analyze the following journal entry and :
            1. Determine the mood (happy, netural, sad, angry, anxious, excited,lovely)
            2. Provide a brief supportive response (max 5 sentences)
            Entry: "${content}" 
            Respond in JSON format: {mood: string, response: string}`;

        const result = await model.generateContent(promt);
        const response = await result.response;
        const text = response.text();
        return JSON.parse(text.replace(/```json|```/g, ''));
    }
    catch
    {
        console.error('Error generating AI analysis:', err);
        return { mood: 'netural', response: '' };
    }
};

// get all journal entries
export const getEntries = async (req, res, next) => {
    try
    {
        const entries = await JournalEntry.find({ user: req.user.id }).sort( '-createdAt');
        res.status(200).json({
            success: true,
            //count: entries.length,
            data: entries
        });
    }
    catch (err)
    {
        next(err);
    }
};

// create a new journal entry
export const createEntry = async (req, res, next) => {
    // const { title, content, mood, moodEmoji, date, time, wantsFeedback } = req.body;
    // try
    // {
    //     const aiAnalysis = await genAIAnalysis(content, wantsFeedback);
    //     const entry = await JournalEntry.create({
    //         user: req.user.id,
    //         title,
    //         content,
    //         mood: aiAnalysis.mood || mood,
    //         moodEmoji: aiAnalysis.moodEmoji || moodEmoji,
    //         date,
    //         time,
    //         aiResponse: aiAnalysis.response,
    //         hasAiFeedback: wantsFeedback,
    //     });
    //     res.status(201).json({
    //         success: true,
    //         data: entry
    //     });
    // }
    // catch (err)
    // {
    //     next(err);
    // }
    try
    {
        const { moodEmoji, hasAiFeedback} = req.body;
        const { mood, response: aiResponse } = await genAIAnalysis(req.body.content, hasAiFeedback);
        const entry = await JournalEntry.create({
            ...req.body,
            user: req.user.id,
            mood,
            aiResponse
        });
        res.status(201).json({ success: true, data: entry });    
    }
    catch (err)
    {
        console.error('Create Entry Error:', err);
        next(err);
    }
};



// export const createEntry = async (req, res, next) => {
//   try {
//     const { moodEmoji, hasAiFeedback } = req.body;
    
//     // Add error handling for AI analysis
//     let mood = req.body.mood;
//     let aiResponse = "";
    
//     if (hasAiFeedback) {
//       try {
//         const analysis = await getAIAnalysis(req.body.content, true);
//         mood = analysis.mood || mood; // Fallback to original mood
//         aiResponse = analysis.response || "";
//       } catch (aiError) {
//         console.error("AI Analysis Failed:", aiError);
//         // Continue with original mood
//       }
//     }

//     const entry = await JournalEntry.create({
//       ...req.body,
//       user: req.user.id,
//       mood,
//       aiResponse,
//       hasAiFeedback: !!aiResponse // Only true if AI succeeded
//     });

//     res.status(201).json({ success: true, data: entry });
//   } catch (error) {  // ← Make sure this parameter exists
//     next(error);
//   }
// };


// update a journal entry
export const updateEntry = async (req, res, next) => {
  try 
  {
    let entry = await JournalEntry.findById(req.params.id);
    
    if (!entry) 
    {
      return next(new ErrorResponse(`Entry not found with id of ${req.params.id}`, 404));
    }
    
    if (entry.user.toString() !== req.user.id) 
    {
      return next(new ErrorResponse(`User not authorized to update this entry`, 401));
    }
    entry = await JournalEntry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.status(200).json({
      success: true,
      data: entry
    });
  } 
  catch (err) 
  {
    next(err);
  }
};

export const deleteEntry = async (req, res, next) => {
  try 
  {
    const entry = await JournalEntry.findById(req.params.id);
    
    if (!entry) 
    {
      return next(new ErrorResponse(`Entry not found with id of ${req.params.id}`, 404));
    }
    
    if (entry.user.toString() !== req.user.id) 
    {
      return next(new ErrorResponse(`User not authorized to delete this entry`, 401));
    }

    await entry.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } 
  catch (err) 
  {
    next(err);
  }
};
