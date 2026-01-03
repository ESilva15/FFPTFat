(() => {
  if (window.hasRun) {
    return;
  }
  window.hasRun = true;

  function zeroIfNull(v) {
    if (!v) {
      return Big(0.0).toString().replace('.', ',');
    }

    return v;
  }

  // map the FatQR fields into the DOM IDs
  const fieldMap = {
    "TaxRegistrationNumber": {
      "fieldID": "nifEmitente",
      "parser": (v => {return v;})
    },
    "ATCUD": {
      "fieldID": "ATCUD",
      "parser": (v => {return v;})
    },
    "InvoiceType": {
      "fieldID": "tipoDocumento",
      "parser": (v => {return v;})
    },
    "InvoiceNo": {
      "fieldID": "numeroDocumento",
      "parser": (v => {return v;})
    },
    "InvoiceDate": {
      "fieldID": "dataEmissaoDocumento",
      "parser": (v => {
        const invoiceDate = new Date(v);
        const year = invoiceDate.getFullYear();
        const month = String(invoiceDate.getMonth() + 1).padStart(2, "0");
        const day = String(invoiceDate.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      })
    },
    "InvoiceStatus": {
      "fieldID": "estadoDocumento",
      "parser": (v => {return v;})
    },
    "SWCertNo": {
      "fieldID": "numeroCertificado",
      "parser": (v => {return v;})
    },
    "HashQuartet": {
      "fieldID": "hashDocumento",
      "parser": (v => {return v;})
    },
    "WithholdingTaxAmount": {
      "fieldID": "outrasSituacoesText",
      "parser": (v => {return zeroIfNull(v);})
    },
    "StampDuty": {
      "fieldID": "impostoSeloText",
      "parser": (v => {return zeroIfNull(v);})
    }
  }


  function updateField(field, value) {
    const elem = document.getElementById(field.fieldID);
    if (!elem) {
      throw new Error("no element with id " + field.fieldID + " in DOM");
    }

    value = field.parser(value);

    elem.value = value;
  }

  function setValueAndTrigger(input, value) {
    input.focus();
    input.value = value;

    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    input.blur();
  }

  function table(qr) {
    var curIndex = 0;
    const table = document.getElementById("linhasDocumentoEdit");
    const tableBody = table.querySelector("tbody");
    const addLineBtn = document.getElementById("addNewLineBtn");

    const region = qr["TaxCountryRegion"];

    function addLine() {
      curIndex += 1;
      addLineBtn.click();
    }

    function insertLine(total, region, tax) {
      const totalInputField = tableBody.querySelector("#total_" + curIndex);
      const taxRegionInputField = tableBody.querySelector("#regiao_" + curIndex);
      const taxInputField = tableBody.querySelector("#tIva_" + curIndex);

      setValueAndTrigger(totalInputField, total.toString().replace('.', ','));
      setValueAndTrigger(taxRegionInputField, region);
      setValueAndTrigger(taxInputField, tax);
    }

    const normalTaxSelectOption = "01";
    const normal = Big(qr["TaxableNormalBase"]).plus(Big(qr["VatTotalNormalBase"]));
    if (normal.gt(0)) {
      insertLine(normal, region, normalTaxSelectOption);
    }

    const intermediateTaxSelectOption = "02";
    const intermediate = Big(qr["TaxableIntermediateBase"]).plus(Big(qr["VatTotalIntermediateTax"]));
    if (intermediate.gt(0)) {
      addLine();
      insertLine(intermediate, region, intermediateTaxSelectOption);
    }

    const reducedTaxSelectOption = "03";
    const reduced = Big(qr["TaxableReduced"]).plus(Big(qr["VatTotalReducedTax"]));
    if (reduced.gt(0)) {
      addLine();
      insertLine(reduced, region, reducedTaxSelectOption);
    }

    console.log("Normal      : ", normal.toString());
    console.log("Intermediate: ", intermediate.toString());
    console.log("Reduced     : ", reduced.toString());
  }

  browser.runtime.onMessage.addListener((message) => {
    if (message.action !== "parseQR") {
      return;
    } 

    const qr = new window.FatQR();
    qr.scan(message.qr);
    console.log(qr);

    // This will take care of the normal fields, for now
    for (const key in fieldMap) {
      try {
        updateField(fieldMap[key], qr[key]);
      } catch (err) {
        console.error(err);
      }
    }

    // Then we can fill the table - I will think of a better method later
    table(qr["IFiscalSpace"]);
  });
})();

