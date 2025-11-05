import { useState } from 'react';
import { FileText, CheckCircle, AlertCircle, Download, RefreshCw, Loader } from 'lucide-react';

const STEPS = [
    { id: 1, title: '背景・目的', description: '研究の背景と目的を整理' },
    { id: 2, title: '論文全体像', description: '論文構造の作成' },
    { id: 3, title: 'アブストラクト', description: '要約の作成' },
    { id: 4, title: '最終論文', description: '完全版の作成' }
];

export default function Home() {
    const [currentStep, setCurrentStep] = useState(1);
    const [stepData, setStepData] = useState({
        step1Input: '',
        step1Output: '',
        step2Output: '',
        step3Output: '',
        step4Output: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // バックエンドAPI経由でClaude APIを呼び出し
    const callClaude = async (prompt, systemPrompt = '') => {
        setLoading(true);
        setError('');
        
        try {
            const response = await fetch('/api/claude', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    prompt,
                    systemPrompt
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `API Error: ${response.status}`);
            }

            const data = await response.json();
            return data.text;
        } catch (err) {
            setError(`エラーが発生しました: ${err.message}`);
            return null;
        } finally {
            setLoading(false);
        }
    };

    // ステップ1: 背景・目的の要約と清書
    const handleStep1Summary = async () => {
        if (!stepData.step1Input.trim()) {
            setError('背景・目的の下書きを入力してください');
            return;
        }

        const prompt = `以下は論文の背景と目的を下書きしたものです。これを3〜5行で要約し、内容に飛躍や不足があれば指摘してください。

###下書き本文
${stepData.step1Input}`;

        const result = await callClaude(prompt);
        if (result) {
            alert('要約と指摘:\n\n' + result);
        }
    };

    const handleStep1Finalize = async () => {
        if (!stepData.step1Input.trim()) {
            setError('背景・目的の下書きを入力してください');
            return;
        }

        const prompt = `以下は論文の背景と目的を下書きしたものです。これを清書し、背景および目的として完成させてください。

### 内容
${stepData.step1Input}`;

        const result = await callClaude(prompt);
        if (result) {
            setStepData(prev => ({ ...prev, step1Output: result }));
        }
    };

    // ステップ2: 論文全体像の生成
    const handleStep2Generate = async () => {
        if (!stepData.step1Output.trim()) {
            setError('まずステップ1で背景・目的を完成させてください');
            return;
        }

        const prompt = `以下は論文の背景・目的部分です。これをもとに、論文を完成させてください。
- 論文の構成は①背景②目的③材料と方法④結果⑤考察⑥結論のように、形式を守ってください。
- 不明な数値があれば、不正確な値を入れずフェルミ推定などの推定を行い、推定値を代入してください。
- ただし、推定値には必ず（推定値）と明記してください。
- 文字数はおよそ1万文字とします。

### 内容
${stepData.step1Output}`;

        const systemPrompt = 'あなたは優秀な研究者です。論理的で体系的な論文を作成することに長けています。';
        const result = await callClaude(prompt, systemPrompt);
        if (result) {
            setStepData(prev => ({ ...prev, step2Output: result }));
        }
    };

    // ステップ3: アブストラクトの生成
    const handleStep3Generate = async () => {
        if (!stepData.step2Output.trim()) {
            setError('まずステップ2で論文全体像を生成してください');
            return;
        }

        const prompt = `上記論文のアブストラクトを作成してください。推定値はアブストラクトに入らないように考慮してください。

### 論文
${stepData.step2Output}`;

        const result = await callClaude(prompt);
        if (result) {
            setStepData(prev => ({ ...prev, step3Output: result }));
        }
    };

    // ステップ4: 最終論文の生成
    const handleStep4Generate = async () => {
        if (!stepData.step3Output.trim()) {
            setError('まずステップ3でアブストラクトを生成してください');
            return;
        }

        const prompt = `### 依頼
下記論文アブストラクトから、本論文を完成してください。

### 条件
- 推定値で研究を作成しているため、先行研究から得られる値は代入してください。
- 先行研究などの参考文献が得られることを期待しています。信頼性が高いものを選んでください
- 新規性の検討等、論文としてのロバスト性を高めてください
- 「結果と目的の一致度」「先行研究との比較」「否定的視点と限界」「今後の展望」を含めてください

### アブストラクト
${stepData.step3Output}`;

        const systemPrompt = 'あなたは経験豊富な研究者です。先行研究を徹底的に調査し、批判的思考を持って論文を執筆します。';
        const result = await callClaude(prompt, systemPrompt);
        if (result) {
            setStepData(prev => ({ ...prev, step4Output: result }));
        }
    };

    // ステップ移動
    const goToStep = (stepNumber) => {
        setCurrentStep(stepNumber);
        setError('');
    };

    const canProceedToStep = (stepNumber) => {
        if (stepNumber === 1) return true;
        if (stepNumber === 2) return stepData.step1Output.trim() !== '';
        if (stepNumber === 3) return stepData.step2Output.trim() !== '';
        if (stepNumber === 4) return stepData.step3Output.trim() !== '';
        return false;
    };

    const downloadPaper = () => {
        const blob = new Blob([stepData.step4Output], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'research_paper.txt';
        a.click();
        URL.revokeObjectURL(url);
    };

    const resetAll = () => {
        if (confirm('新しい論文の作成を開始しますか？現在の内容は失われます。')) {
            setStepData({
                step1Input: '',
                step1Output: '',
                step2Output: '',
                step3Output: '',
                step4Output: ''
            });
            setCurrentStep(1);
            setError('');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
            {/* ヘッダー */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-8 px-6 rounded-xl shadow-xl mb-6">
                <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                    <FileText size={40} />
                    論文執筆フレームワーク
                </h1>
                <p className="text-purple-100">AIを活用した体系的な研究プロセス</p>
            </div>

            {/* ステップインジケーター */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                    {STEPS.map((step, index) => (
                        <div key={step.id} className="flex items-center flex-1 min-w-[120px]">
                            <div className="flex flex-col items-center flex-1">
                                <button
                                    onClick={() => canProceedToStep(step.id) && goToStep(step.id)}
                                    disabled={!canProceedToStep(step.id)}
                                    className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mb-2 transition-all duration-300 ${
                                        currentStep === step.id
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-110'
                                            : canProceedToStep(step.id)
                                            ? 'bg-gradient-to-r from-green-400 to-blue-400 text-white cursor-pointer hover:scale-105'
                                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }`}
                                >
                                    {canProceedToStep(step.id) && currentStep !== step.id ? (
                                        <CheckCircle size={24} />
                                    ) : (
                                        step.id
                                    )}
                                </button>
                                <div className="text-center">
                                    <div className="font-semibold text-gray-800 text-sm">{step.title}</div>
                                    <div className="text-xs text-gray-500">{step.description}</div>
                                </div>
                            </div>
                            {index < STEPS.length - 1 && (
                                <div className="flex-1 h-1 bg-gray-300 mx-2 rounded hidden md:block">
                                    <div
                                        className={`h-full transition-all duration-500 rounded ${
                                            canProceedToStep(step.id + 1)
                                                ? 'bg-gradient-to-r from-green-400 to-blue-400'
                                                : 'bg-gray-300'
                                        }`}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* エラー表示 */}
            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-lg flex items-start gap-3">
                    <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                    <p className="text-red-700">{error}</p>
                </div>
            )}

            {/* メインコンテンツエリア */}
            <div className="bg-white rounded-xl shadow-lg p-8">
                {/* ステップ1: 背景・目的 */}
                {currentStep === 1 && (
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">
                            ステップ1: 背景・目的の作成
                        </h2>
                        <p className="text-gray-600 mb-6">
                            研究したいこと、調べたいことの背景と目的を記述してください。
                            AIが内容を要約し、改善点を指摘した後、清書を行います。
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                背景・目的の下書き
                            </label>
                            <textarea
                                value={stepData.step1Input}
                                onChange={(e) =>
                                    setStepData(prev => ({ ...prev, step1Input: e.target.value }))
                                }
                                className="w-full h-64 p-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                                placeholder="例：
近年、気候変動による農業への影響が深刻化している。特に水稲栽培において、高温による品質低下が問題となっている...

【目的】
本研究では、高温耐性を持つ水稲品種の開発可能性について検討する..."
                            />
                        </div>

                        <div className="flex gap-4 mb-6 flex-wrap">
                            <button
                                onClick={handleStep1Summary}
                                disabled={loading}
                                className="flex-1 min-w-[200px] bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader className="animate-spin" size={20} />
                                        要約中...
                                    </>
                                ) : (
                                    '① 要約と改善点の確認'
                                )}
                            </button>
                            <button
                                onClick={handleStep1Finalize}
                                disabled={loading}
                                className="flex-1 min-w-[200px] bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader className="animate-spin" size={20} />
                                        清書中...
                                    </>
                                ) : (
                                    '② 清書して完成'
                                )}
                            </button>
                        </div>

                        {stepData.step1Output && (
                            <div className="mt-8">
                                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <CheckCircle className="text-green-500" size={24} />
                                    完成した背景・目的
                                </h3>
                                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border-2 border-purple-200">
                                    <pre className="whitespace-pre-wrap text-gray-700 font-sans">
                                        {stepData.step1Output}
                                    </pre>
                                </div>
                                <button
                                    onClick={() => goToStep(2)}
                                    className="mt-6 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
                                >
                                    次のステップへ →
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* ステップ2: 論文全体像 */}
                {currentStep === 2 && (
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">
                            ステップ2: 論文全体像の生成
                        </h2>
                        <p className="text-gray-600 mb-6">
                            背景・目的をもとに、論文の全体構造を生成します。
                            推定値を使用して、論文の各セクションを作成します。
                        </p>

                        <div className="bg-blue-50 p-4 rounded-lg mb-6 border-l-4 border-blue-500">
                            <h4 className="font-semibold text-blue-800 mb-2">使用する背景・目的:</h4>
                            <p className="text-sm text-gray-700 line-clamp-4">
                                {stepData.step1Output}
                            </p>
                        </div>

                        <button
                            onClick={handleStep2Generate}
                            disabled={loading}
                            className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg transition duration-200 mb-6 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader className="animate-spin" size={24} />
                                    論文全体像を生成中（数分かかります）...
                                </>
                            ) : (
                                '論文全体像を生成'
                            )}
                        </button>

                        {stepData.step2Output && (
                            <div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <CheckCircle className="text-green-500" size={24} />
                                    生成された論文全体像
                                </h3>
                                <div className="bg-gray-50 p-6 rounded-lg border-2 border-gray-200 max-h-96 overflow-y-auto">
                                    <pre className="whitespace-pre-wrap text-gray-700 font-sans text-sm">
                                        {stepData.step2Output}
                                    </pre>
                                </div>
                                <div className="flex gap-4 mt-6 flex-wrap">
                                    <button
                                        onClick={() => goToStep(1)}
                                        className="flex-1 min-w-[200px] bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                                    >
                                        ← 背景・目的を修正
                                    </button>
                                    <button
                                        onClick={() => goToStep(3)}
                                        className="flex-1 min-w-[200px] bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                                    >
                                        次のステップへ →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ステップ3: アブストラクト */}
                {currentStep === 3 && (
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">
                            ステップ3: アブストラクトの作成
                        </h2>
                        <p className="text-gray-600 mb-6">
                            論文全体像から要約（アブストラクト）を作成します。
                            推定値の影響を排除し、核心的な内容のみを抽出します。
                        </p>

                        <button
                            onClick={handleStep3Generate}
                            disabled={loading}
                            className="w-full bg-purple-500 hover:bg-purple-600 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg transition duration-200 mb-6 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader className="animate-spin" size={24} />
                                    アブストラクトを生成中...
                                </>
                            ) : (
                                'アブストラクトを生成'
                            )}
                        </button>

                        {stepData.step3Output && (
                            <div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <CheckCircle className="text-green-500" size={24} />
                                    生成されたアブストラクト
                                </h3>
                                <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg border-2 border-purple-200">
                                    <pre className="whitespace-pre-wrap text-gray-700 font-sans">
                                        {stepData.step3Output}
                                    </pre>
                                </div>
                                <div className="flex gap-4 mt-6 flex-wrap">
                                    <button
                                        onClick={() => goToStep(2)}
                                        className="flex-1 min-w-[200px] bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                                    >
                                        ← 論文全体像を見直す
                                    </button>
                                    <button
                                        onClick={() => goToStep(4)}
                                        className="flex-1 min-w-[200px] bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200"
                                    >
                                        最終ステップへ →
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ステップ4: 最終論文 */}
                {currentStep === 4 && (
                    <div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">
                            ステップ4: 最終論文の完成
                        </h2>
                        <p className="text-gray-600 mb-6">
                            アブストラクトをもとに、先行研究を調査し、完全版の論文を作成します。
                            信頼性の高い参考文献を含め、論文としてのロバスト性を高めます。
                        </p>

                        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6 flex items-start gap-3">
                            <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
                            <p className="text-yellow-800">
                                <strong>注意:</strong> このステップは先行研究の調査を含むため、
                                数分から10分程度かかる場合があります。
                            </p>
                        </div>

                        <button
                            onClick={handleStep4Generate}
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition duration-200 mb-6 shadow-lg flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader className="animate-spin" size={24} />
                                    最終論文を生成中（時間がかかります）...
                                </>
                            ) : (
                                '最終論文を生成'
                            )}
                        </button>

                        {stepData.step4Output && (
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    🎉 完成した論文
                                </h3>
                                <div className="bg-white p-8 rounded-lg border-2 border-green-300 shadow-lg max-h-[600px] overflow-y-auto">
                                    <pre className="whitespace-pre-wrap text-gray-700 font-sans">
                                        {stepData.step4Output}
                                    </pre>
                                </div>
                                <div className="flex gap-4 mt-6 flex-wrap">
                                    <button
                                        onClick={downloadPaper}
                                        className="flex-1 min-w-[200px] bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                                    >
                                        <Download size={20} />
                                        論文をダウンロード
                                    </button>
                                    <button
                                        onClick={resetAll}
                                        className="flex-1 min-w-[200px] bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                                    >
                                        <RefreshCw size={20} />
                                        新しい論文を作成
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* 使い方ガイド */}
            <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">💡 使い方のヒント</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-blue-800 mb-2">ステップ1のコツ</h4>
                        <p className="text-gray-700">
                            まずは思いつくままに書いてOK。要約機能で客観的な視点を得られます。
                        </p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-purple-800 mb-2">ステップ2のコツ</h4>
                        <p className="text-gray-700">
                            推定値が含まれますが、論文構造の把握に役立ちます。
                        </p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-green-800 mb-2">ステップ3のコツ</h4>
                        <p className="text-gray-700">
                            抽象化により、本質的な研究内容のみが抽出されます。
                        </p>
                    </div>
                    <div className="bg-pink-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-pink-800 mb-2">ステップ4のコツ</h4>
                        <p className="text-gray-700">
                            先行研究を含む完全版。時間がかかりますが待つ価値があります。
                        </p>
                    </div>
                </div>
            </div>

            {/* フッター */}
            <div className="mt-8 text-center text-gray-600 text-sm">
                <p>論文執筆フレームワーク - AI Research Assistant</p>
                <p className="text-gray-400 mt-1">Powered by Claude API</p>
            </div>
        </div>
    );
}
