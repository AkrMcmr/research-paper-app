import Anthropic from '@anthropic-ai/sdk';

export default async function handler(req, res) {
  // POSTメソッドのみ許可
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // APIキーの確認
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  try {
    const { prompt, systemPrompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // Anthropic SDKの初期化
    const anthropic = new Anthropic({
      apiKey: apiKey,
    });

    // メッセージの構築
    const messages = [
      {
        role: 'user',
        content: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt
      }
    ];

    // Claude APIの呼び出し
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 16000,
      messages: messages
    });

    // レスポンスの返却
    return res.status(200).json({
      text: message.content[0].text
    });

  } catch (error) {
    console.error('API Error:', error);
    
    // エラーレスポンス
    return res.status(500).json({
      error: 'Failed to generate response',
      details: error.message
    });
  }
}
