import { useState } from "react";
import Button from "@/components/base/Button";
import Card from "@/components/base/Card";
import { TextInput } from "@/components/base/FormField";
import { getCurrentRate, setManualRate } from "@/lib/nexora/currency";
import { formatDate } from "@/lib/nexora/format";

export default function ExchangeRateManager() {
  const [usdToDop, setUsdToDop] = useState(getCurrentRate("USD", "DOP").toString());
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    const rate = parseFloat(usdToDop);
    if (!isNaN(rate) && rate > 0) {
      setManualRate("USD", "DOP", rate);
      setManualRate("DOP", "USD", 1 / rate);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <Card>
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-foreground-900">Tasa de Cambio</h3>
          <p className="mt-1 text-sm text-foreground-500">
            Configura la tasa de cambio actual para conversiones automáticas entre USD y DOP.
          </p>
        </div>

        <div className="rounded-lg border border-background-200 bg-background-50 p-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-foreground-700 mb-2">
                1 USD = ? DOP
              </label>
              <div className="flex gap-2">
                <TextInput
                  type="number"
                  value={usdToDop}
                  onChange={(e) => setUsdToDop(e.target.value)}
                  placeholder="58.50"
                  step="0.01"
                  className="flex-1"
                />
                <Button onClick={handleSave} variant="primary">
                  Guardar
                </Button>
              </div>
              {saved && (
                <p className="mt-2 text-xs text-green-600 font-medium">✓ Guardado correctamente</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <div className="rounded-lg bg-primary-50 p-3 border border-primary-200">
                <p className="text-xs font-medium text-primary-900 mb-2">Información</p>
                <div className="text-xs text-primary-800 space-y-1">
                  <p>• Tasa actual: 1 USD = {usdToDop} DOP</p>
                  <p>• Conversión inversa: 1 DOP = ${(1 / parseFloat(usdToDop || "1")).toFixed(4)}</p>
                  <p>• Los precios en ambas monedas se convertirán automáticamente</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-xs text-foreground-500">
            💡 Consejo: Actualiza la tasa de cambio regularmente según el mercado actual.
          </p>
        </div>
      </div>
    </Card>
  );
}
