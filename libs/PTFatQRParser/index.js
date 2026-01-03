// DISCLAIMER
// I used ChatGPT to port this JS script based on another project of mine that
// does the same thing in Go: https://github.com/ESilva15/gofatqr
 
function parseDecimal(val) {
  if (val == null || val === "") return null;
  return val.replace(",", ".");
}

function stringDecimal(val) {
  if (val == null) return "";
  return Number(val).toFixed(DEC_COUNT);
}

function parseInvoiceDate(val) {
  // YYYYMMDD
  const y = val.slice(0, 4);
  const m = val.slice(4, 6);
  const d = val.slice(6, 8);
  return new Date(`${y}-${m}-${d}T00:00:00+00:00`);
}

class FiscalSpace {
  constructor() {
    this.TaxCountryRegion = "";
    this.TaxableBase = null;
    this.TaxableReduced = null;
    this.VatTotalReducedTax = null;
    this.TaxableIntermediateBase = null;
    this.VatTotalIntermediateTax = null;
    this.TaxableNormalBase = null;
    this.VatTotalNormalBase = null;
  }
}

class FatQR {
  constructor() {
    this.TaxRegistrationNumber = "";
    this.CustomerTaxID = "";
    this.Country = "";
    this.InvoiceType = "";
    this.InvoiceStatus = "";
    this.InvoiceDate = null;
    this.InvoiceNo = "";
    this.ATCUD = "";

    this.IFiscalSpace = new FiscalSpace();
    this.JFiscalSpace = new FiscalSpace();
    this.KFiscalSpace = new FiscalSpace();

    this.NotTaxable = null;
    this.StampDuty = null;
    this.TaxPayable = null;
    this.GrossTotal = null;
    this.WithholdingTaxAmount = null;

    this.HashQuartet = "";
    this.SWCertNo = 0;
    this.OtherInfo = "";
  }

  toJSON() {
    return JSON.stringify(this);
  }

  fromJSON(json) {
    Object.assign(this, JSON.parse(json));
  }


  toString() {
    return FIELD_ORDER
      .filter(k => fieldMap[k] && !fieldMap[k].empty(this))
      .map(k => fieldMap[k].stringify(this))
      .join(SEPARATOR);
  };

  scan(str) {
    const parts = str.split(SEPARATOR);

    for (const part of parts) {
      const [key, value] = part.split(":", 2);
      if (!fieldMap[key]) {
        throw new Error(`Invalid key '${key}'`);
      }
      fieldMap[key].parse(this, value);
    }
  };
}

const FIELD_ORDER = [
  "A","B","C","D","E","F","G","H",
  "I1","I2","I3","I4","I5","I6","I7","I8",
  "J1","J2","J3","J4","J5","J6","J7","J8",
  "K1","K2","K3","K4","K5","K6","K7","K8",
  "L","M","N","O","P","Q","R","S"
];

const DEC_COUNT = 2;
const SEPARATOR = "*";

// Field codec map
const fieldMap = {
  A: {
    required: true,
    parse: (f, val) => f.TaxRegistrationNumber = val,
    stringify: f => `A:${f.TaxRegistrationNumber}`,
    empty: f => f.TaxRegistrationNumber === ""
  },
  B: {
    required: true,
    parse: (f, val) => f.CustomerTaxID = val,
    stringify: f => `B:${f.CustomerTaxID}`,
    empty: f => f.CustomerTaxID === ""
  },
  C: {
    required: true,
    parse: (f, val) => f.Country = val,
    stringify: f => `C:${f.Country}`,
    empty: f => f.Country === ""
  },
  D: {
    required: true,
    parse: (f, val) => f.InvoiceType = val,
    stringify: f => `D:${f.InvoiceType}`,
    empty: f => f.InvoiceType === ""
  },
  E: {
    required: true,
    parse: (f, val) => f.InvoiceStatus = val,
    stringify: f => `E:${f.InvoiceStatus}`,
    empty: f => f.InvoiceStatus === ""
  },
  F: {
    required: true,
    parse: (f, val) => f.InvoiceDate = new Date(`${val.slice(0, 4)}-${val.slice(4, 6)}-${val.slice(6, 8)}`),
    stringify: f => `F:${f.InvoiceDate.toISOString().slice(0, 10).replace(/-/g, '')}`,
    empty: f => !f.InvoiceDate
  },
  G: {
    required: true,
    parse: (f, val) => f.InvoiceNo = val,
    stringify: f => `G:${f.InvoiceNo}`,
    empty: f => f.InvoiceNo === ""
  },
  H: {
    required: true,
    parse: (f, val) => f.ATCUD = val,
    stringify: f => `H:${f.ATCUD}`,
    empty: f => f.ATCUD === ""
  },
  // I1-I8
  I1: { required: true, parse: (f, v) => f.IFiscalSpace.TaxCountryRegion = v, stringify: f => `I1:${f.IFiscalSpace.TaxCountryRegion}`, empty: f => !f.IFiscalSpace.TaxCountryRegion },
  I2: { required: false, parse: (f, v) => f.IFiscalSpace.TaxableBase = parseDecimal(v), stringify: f => `I2:${formatDecimal(f.IFiscalSpace.TaxableBase)}`, empty: f => f.IFiscalSpace.TaxableBase == null },
  I3: { required: false, parse: (f, v) => f.IFiscalSpace.TaxableReduced = parseDecimal(v), stringify: f => `I3:${formatDecimal(f.IFiscalSpace.TaxableReduced)}`, empty: f => f.IFiscalSpace.TaxableReduced == null },
  I4: { required: false, parse: (f, v) => f.IFiscalSpace.VatTotalReducedTax = parseDecimal(v), stringify: f => `I4:${formatDecimal(f.IFiscalSpace.VatTotalReducedTax)}`, empty: f => f.IFiscalSpace.VatTotalReducedTax == null },
  I5: { required: false, parse: (f, v) => f.IFiscalSpace.TaxableIntermediateBase = parseDecimal(v), stringify: f => `I5:${formatDecimal(f.IFiscalSpace.TaxableIntermediateBase)}`, empty: f => f.IFiscalSpace.TaxableIntermediateBase == null },
  I6: { required: false, parse: (f, v) => f.IFiscalSpace.VatTotalIntermediateTax = parseDecimal(v), stringify: f => `I6:${formatDecimal(f.IFiscalSpace.VatTotalIntermediateTax)}`, empty: f => f.IFiscalSpace.VatTotalIntermediateTax == null },
  I7: { required: false, parse: (f, v) => f.IFiscalSpace.TaxableNormalBase = parseDecimal(v), stringify: f => `I7:${formatDecimal(f.IFiscalSpace.TaxableNormalBase)}`, empty: f => f.IFiscalSpace.TaxableNormalBase == null },
  I8: { required: false, parse: (f, v) => f.IFiscalSpace.VatTotalNormalBase = parseDecimal(v), stringify: f => `I8:${formatDecimal(f.IFiscalSpace.VatTotalNormalBase)}`, empty: f => f.IFiscalSpace.VatTotalNormalBase == null },

  // J1-J8
  J1: { required: false, parse: (f, v) => f.JFiscalSpace.TaxCountryRegion = v, stringify: f => `J1:${f.JFiscalSpace.TaxCountryRegion}`, empty: f => !f.JFiscalSpace.TaxCountryRegion },
  J2: { required: false, parse: (f, v) => f.JFiscalSpace.TaxableBase = parseDecimal(v), stringify: f => `J2:${formatDecimal(f.JFiscalSpace.TaxableBase)}`, empty: f => f.JFiscalSpace.TaxableBase == null },
  J3: { required: false, parse: (f, v) => f.JFiscalSpace.TaxableReduced = parseDecimal(v), stringify: f => `J3:${formatDecimal(f.JFiscalSpace.TaxableReduced)}`, empty: f => f.JFiscalSpace.TaxableReduced == null },
  J4: { required: false, parse: (f, v) => f.JFiscalSpace.VatTotalReducedTax = parseDecimal(v), stringify: f => `J4:${formatDecimal(f.JFiscalSpace.VatTotalReducedTax)}`, empty: f => f.JFiscalSpace.VatTotalReducedTax == null },
  J5: { required: false, parse: (f, v) => f.JFiscalSpace.TaxableIntermediateBase = parseDecimal(v), stringify: f => `J5:${formatDecimal(f.JFiscalSpace.TaxableIntermediateBase)}`, empty: f => f.JFiscalSpace.TaxableIntermediateBase == null },
  J6: { required: false, parse: (f, v) => f.JFiscalSpace.VatTotalIntermediateTax = parseDecimal(v), stringify: f => `J6:${formatDecimal(f.JFiscalSpace.VatTotalIntermediateTax)}`, empty: f => f.JFiscalSpace.VatTotalIntermediateTax == null },
  J7: { required: false, parse: (f, v) => f.JFiscalSpace.TaxableNormalBase = parseDecimal(v), stringify: f => `J7:${formatDecimal(f.JFiscalSpace.TaxableNormalBase)}`, empty: f => f.JFiscalSpace.TaxableNormalBase == null },
  J8: { required: false, parse: (f, v) => f.JFiscalSpace.VatTotalNormalBase = parseDecimal(v), stringify: f => `J8:${formatDecimal(f.JFiscalSpace.VatTotalNormalBase)}`, empty: f => f.JFiscalSpace.VatTotalNormalBase == null },

  // K1-K8
  K1: { required: false, parse: (f, v) => f.KFiscalSpace.TaxCountryRegion = v, stringify: f => `K1:${f.KFiscalSpace.TaxCountryRegion}`, empty: f => !f.KFiscalSpace.TaxCountryRegion },
  K2: { required: false, parse: (f, v) => f.KFiscalSpace.TaxableBase = parseDecimal(v), stringify: f => `K2:${formatDecimal(f.KFiscalSpace.TaxableBase)}`, empty: f => f.KFiscalSpace.TaxableBase == null },
  K3: { required: false, parse: (f, v) => f.KFiscalSpace.TaxableReduced = parseDecimal(v), stringify: f => `K3:${formatDecimal(f.KFiscalSpace.TaxableReduced)}`, empty: f => f.KFiscalSpace.TaxableReduced == null },
  K4: { required: false, parse: (f, v) => f.KFiscalSpace.VatTotalReducedTax = parseDecimal(v), stringify: f => `K4:${formatDecimal(f.KFiscalSpace.VatTotalReducedTax)}`, empty: f => f.KFiscalSpace.VatTotalReducedTax == null },
  K5: { required: false, parse: (f, v) => f.KFiscalSpace.TaxableIntermediateBase = parseDecimal(v), stringify: f => `K5:${formatDecimal(f.KFiscalSpace.TaxableIntermediateBase)}`, empty: f => f.KFiscalSpace.TaxableIntermediateBase == null },
  K6: { required: false, parse: (f, v) => f.KFiscalSpace.VatTotalIntermediateTax = parseDecimal(v), stringify: f => `K6:${formatDecimal(f.KFiscalSpace.VatTotalIntermediateTax)}`, empty: f => f.KFiscalSpace.VatTotalIntermediateTax == null },
  K7: { required: false, parse: (f, v) => f.KFiscalSpace.TaxableNormalBase = parseDecimal(v), stringify: f => `K7:${formatDecimal(f.KFiscalSpace.TaxableNormalBase)}`, empty: f => f.KFiscalSpace.TaxableNormalBase == null },
  K8: { required: false, parse: (f, v) => f.KFiscalSpace.VatTotalNormalBase = parseDecimal(v), stringify: f => `K8:${formatDecimal(f.KFiscalSpace.VatTotalNormalBase)}`, empty: f => f.KFiscalSpace.VatTotalNormalBase == null },

  // L-S
  L: { required: false, parse: (f, v) => f.NotTaxable = parseDecimal(v), stringify: f => `L:${formatDecimal(f.NotTaxable)}`, empty: f => f.NotTaxable == null },
  M: { required: false, parse: (f, v) => f.StampDuty = parseDecimal(v), stringify: f => `M:${formatDecimal(f.StampDuty)}`, empty: f => f.StampDuty == null },
  N: { required: true, parse: (f, v) => f.TaxPayable = parseDecimal(v), stringify: f => `N:${formatDecimal(f.TaxPayable)}`, empty: f => f.TaxPayable == null },
  O: { required: true, parse: (f, v) => f.GrossTotal = parseDecimal(v), stringify: f => `O:${formatDecimal(f.GrossTotal)}`, empty: f => f.GrossTotal == null },
  P: { required: false, parse: (f, v) => f.WithholdingTaxAmount = parseDecimal(v), stringify: f => `P:${formatDecimal(f.WithholdingTaxAmount)}`, empty: f => f.WithholdingTaxAmount == null },
  Q: { required: true, parse: (f, v) => f.HashQuartet = v, stringify: f => `Q:${f.HashQuartet}`, empty: f => !f.HashQuartet },
  R: { required: true, parse: (f, v) => f.SWCertNo = parseInt(v, 10), stringify: f => `R:${f.SWCertNo.toString().padStart(4, '0')}`, empty: f => f.SWCertNo < 1 },
  S: { required: false, parse: (f, v) => f.OtherInfo = v, stringify: f => `S:${f.OtherInfo}`, empty: f => !f.OtherInfo }
};

window.FatQR = FatQR;
