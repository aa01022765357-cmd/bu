/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Info,
  RotateCcw,
  Truck,
} from 'lucide-react';

type Judgment = '무료배송' | '추가 구매안내' | '배송비부과';

interface CalculationResult {
  regularPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  paymentAmount: number;
  judgment: Judgment;
  shortageAmount: number | null;
}

interface PresetCondition {
  id: string;
  label: string;
  regularPrice: string;
  discountAmount: string;
  freeShippingThreshold: string;
}

const PRESET_CONDITIONS: PresetCondition[] = [
  {
    id: 'cond1',
    label: '조건 1',
    regularPrice: '45000',
    discountAmount: '5000',
    freeShippingThreshold: '4000',
  },
  {
    id: 'cond2',
    label: '조건 2',
    regularPrice: '30000',
    discountAmount: '5000',
    freeShippingThreshold: '30000',
  },
  {
    id: 'cond3',
    label: '조건 3',
    regularPrice: '28000',
    discountAmount: '4000',
    freeShippingThreshold: '30000',
  },
];

function formatWon(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

function evaluateShipping(
  regularPriceRaw: string,
  discountAmountRaw: string,
  thresholdRaw: string
): { error: string } | { result: CalculationResult } {
  const trimmedRegular = regularPriceRaw.trim();
  const trimmedDiscount = discountAmountRaw.trim();
  const trimmedThreshold = thresholdRaw.trim();

  if (
    trimmedRegular === '' ||
    trimmedDiscount === '' ||
    trimmedThreshold === ''
  ) {
    return { error: '값을 확인해주세요' };
  }

  const regularPrice = Number(trimmedRegular);
  const discountAmount = Number(trimmedDiscount);
  const freeShippingThreshold = Number(trimmedThreshold);

  if (
    !Number.isFinite(regularPrice) ||
    !Number.isFinite(discountAmount) ||
    !Number.isFinite(freeShippingThreshold)
  ) {
    return { error: '값을 확인해주세요' };
  }

  if (
    regularPrice < 0 ||
    discountAmount < 0 ||
    freeShippingThreshold < 0 ||
    discountAmount > regularPrice
  ) {
    return { error: '값을 확인해주세요' };
  }

  const paymentAmount = Number((regularPrice - discountAmount).toFixed(10));
  let judgment: Judgment;

  if (paymentAmount >= freeShippingThreshold) {
    judgment = '무료배송';
  } else if (paymentAmount >= freeShippingThreshold - 5000) {
    judgment = '추가 구매안내';
  } else {
    judgment = '배송비부과';
  }

  const shortageAmount =
    judgment === '무료배송'
      ? null
      : Number((freeShippingThreshold - paymentAmount).toFixed(10));

  return {
    result: {
      regularPrice,
      discountAmount,
      freeShippingThreshold,
      paymentAmount,
      judgment,
      shortageAmount,
    },
  };
}

export default function App() {
  const [regularPrice, setRegularPrice] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<string>('');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const runCalculation = (
    priceStr: string,
    discountStr: string,
    thresholdStr: string
  ) => {
    const outcome = evaluateShipping(priceStr, discountStr, thresholdStr);
    if ('error' in outcome) {
      setErrorMessage(outcome.error);
      setResult(null);
    } else {
      setErrorMessage(null);
      setResult(outcome.result);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    runCalculation(regularPrice, discountAmount, freeShippingThreshold);
  };

  const handlePresetClick = (preset: PresetCondition) => {
    setRegularPrice(preset.regularPrice);
    setDiscountAmount(preset.discountAmount);
    setFreeShippingThreshold(preset.freeShippingThreshold);
    setActivePreset(preset.id);
    runCalculation(
      preset.regularPrice,
      preset.discountAmount,
      preset.freeShippingThreshold
    );
  };

  const handleReset = () => {
    setRegularPrice('');
    setDiscountAmount('');
    setFreeShippingThreshold('');
    setErrorMessage(null);
    setResult(null);
    setActivePreset(null);
  };

  const handleInputChange = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    value: string
  ) => {
    setter(value);
    setActivePreset(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 필수 제목 및 제작자 표기 헤더 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            무료배송.결제금액 계산기(B형) 제작자:박주원
          </h1>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            초기화
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 space-y-8">
        {/* 조건 프리셋 선택 바 */}
        <section aria-label="테스트 조건 선택" className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-600">
            금액을 직접 입력하거나 아래 예시 조건을 선택해 바로 계산할 수 있습니다.
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {PRESET_CONDITIONS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={`정가 ${Number(preset.regularPrice).toLocaleString('ko-KR')}원 / 할인 ${Number(preset.discountAmount).toLocaleString('ko-KR')}원 / 기준 ${Number(preset.freeShippingThreshold).toLocaleString('ko-KR')}원`}
                onClick={() => handlePresetClick(preset)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePreset === preset.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* 메인 계산기 2단 레이아웃 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 입력 패널 */}
          <section className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <div className="pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  금액 정보 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  0 이상의 정가, 할인금액, 무료배송 기준 금액을 입력하세요.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="regular-price"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    상품정가
                  </label>
                  <div className="relative">
                    <input
                      id="regular-price"
                      name="regularPrice"
                      type="number"
                      inputMode="numeric"
                      placeholder="예: 30000"
                      value={regularPrice}
                      onChange={(e) =>
                        handleInputChange(setRegularPrice, e.target.value)
                      }
                      className="w-full px-4 py-3 pr-10 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums text-base placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-shadow"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none">
                      원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="discount-amount"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    할인금액
                  </label>
                  <div className="relative">
                    <input
                      id="discount-amount"
                      name="discountAmount"
                      type="number"
                      inputMode="numeric"
                      placeholder="예: 5000"
                      value={discountAmount}
                      onChange={(e) =>
                        handleInputChange(setDiscountAmount, e.target.value)
                      }
                      className="w-full px-4 py-3 pr-10 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums text-base placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-shadow"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none">
                      원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="free-shipping-threshold"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    무료배송 기준
                  </label>
                  <div className="relative">
                    <input
                      id="free-shipping-threshold"
                      name="freeShippingThreshold"
                      type="number"
                      inputMode="numeric"
                      placeholder="예: 30000"
                      value={freeShippingThreshold}
                      onChange={(e) =>
                        handleInputChange(
                          setFreeShippingThreshold,
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-3 pr-10 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono tabular-nums text-base placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-shadow"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none">
                      원
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
                >
                  <Calculator className="w-4 h-4" />
                  계산하기
                </button>
              </div>
            </form>
          </section>

          {/* 결과 출력 패널 */}
          <section
            aria-live="polite"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  계산 및 판정 결과
                </h2>
              </div>

              {/* 입력 검증 오류 출력 */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 p-5 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-base font-semibold text-red-800">
                      {errorMessage}
                    </p>
                    <p className="mt-1 text-sm text-red-700">
                      빈칸이나 음수가 없는지, 할인금액이 상품정가보다 크지 않은지 확인하세요.
                    </p>
                  </div>
                </div>
              )}

              {/* 초기 안내 상태 */}
              {!errorMessage && !result && (
                <div className="mt-10 py-10 text-center space-y-2">
                  <p className="text-sm font-medium text-slate-700">
                    아직 계산된 결과가 없습니다.
                  </p>
                  <p className="text-sm text-slate-500">
                    상품정가, 할인금액, 무료배송 기준을 입력한 뒤 계산하기 버튼을 눌러주세요.
                  </p>
                </div>
              )}

              {/* 계산 결과 표시 */}
              {!errorMessage && result && (
                <div className="mt-6 space-y-6">
                  {/* 결제 금액 & 판정 */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="block text-sm font-medium text-slate-500">
                        결제 금액
                      </span>
                      <p className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
                        {formatWon(result.paymentAmount)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="block text-sm font-medium text-slate-500">
                        판정
                      </span>
                      <div
                        className={`mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-semibold whitespace-nowrap ${
                          result.judgment === '무료배송'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : result.judgment === '추가 구매안내'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        {result.judgment === '무료배송' && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {result.judgment === '추가 구매안내' && (
                          <Info className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        {result.judgment === '배송비부과' && (
                          <Truck className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span>{result.judgment}</span>
                      </div>
                    </div>
                  </div>

                  {/* 부족분 안내: 무료배송이 아닐 때만 표시 */}
                  {result.shortageAmount !== null && (
                    <div
                      className={`p-4 rounded-lg border ${
                        result.judgment === '추가 구매안내'
                          ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <span className="block text-xs font-medium text-slate-500 mb-1">
                        부족분 안내
                      </span>
                      <p className="text-base font-semibold">
                        <span className="font-mono tabular-nums">
                          {formatWon(result.shortageAmount)}
                        </span>{' '}
                        더 구매하면 무료배송
                      </p>
                    </div>
                  )}

                  {/* 계산 내역 요약 */}
                  <div className="pt-4 border-t border-slate-100 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>상품정가</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatWon(result.regularPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>할인금액</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        -{formatWon(result.discountAmount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 pt-2 border-t border-slate-100">
                      <span>무료배송 기준</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {formatWon(result.freeShippingThreshold)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
              결제금액 = 상품정가 - 할인금액 · 부족 금액 = 무료배송 기준 - 결제금액
            </div>
          </section>
        </div>

        {/* 판정 규칙 안내 표 */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">
              판정 및 부족분 안내 기준
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 bg-slate-50/60">
                  <th className="px-6 py-3">조건 구간</th>
                  <th className="px-6 py-3">판정</th>
                  <th className="px-6 py-3">부족분 안내</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-6 py-3 font-mono text-xs sm:text-sm">
                    결제금액 ≥ 무료배송 기준
                  </td>
                  <td className="px-6 py-3 font-semibold text-emerald-700">
                    무료배송
                  </td>
                  <td className="px-6 py-3 text-slate-500">표시하지 않음</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-mono text-xs sm:text-sm">
                    기준 - 5,000 ≤ 결제금액 &lt; 기준
                  </td>
                  <td className="px-6 py-3 font-semibold text-amber-700">
                    추가 구매안내
                  </td>
                  <td className="px-6 py-3">x원 더 구매하면 무료배송</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-mono text-xs sm:text-sm">
                    결제금액 &lt; 기준 - 5,000
                  </td>
                  <td className="px-6 py-3 font-semibold text-rose-700">
                    배송비부과
                  </td>
                  <td className="px-6 py-3">x원 더 구매하면 무료배송</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
