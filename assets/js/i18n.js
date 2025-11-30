(function(){
  const LS_LANG="fin_lang";
  const dict={
    es:{
      app_title:"Finanzas familiares",app_subtitle:"Ingresos por persona + gastos por categoría, por mes",
      add_tx:"Registrar",export_csv:"Exportar",import_csv:"Importar",
      month_filter:"Filtro por mes",month_filter_help:"Selecciona un mes para ver ingresos, gastos, lo más usado y sugerencias.",month:"Mes",
      kpi_income:"Ingresos",kpi_expense:"Gastos",kpi_balance:"Balance",kpi_top:"Lo más usado",
      by_category:"Gastos por categoría",monthly_budget:"Presupuesto mensual (opcional)",save_budget:"Guardar presupuesto",quick_add:"➕ Registro rápido",
      income_by_person:"Ingresos por persona",most_used:"Más usado (frecuencia)",suggestions:"Sugerencias",
      transactions:"Transacciones del mes",clear_month:"Borrar mes (solo local)",transactions_help:"Consejo: registra sueldos como “Ingreso” (persona) y gastos como “Gasto” (categoría).",
      date:"Fecha",type:"Tipo",who_or_cat:"Persona / Categoría",note:"Nota",amount:"Monto",actions:"Acciones",
      footer_tip:"Tip:",footer_tip2:"Puedes exportar CSV para respaldar.",
      register_title:"Registro de ingresos y gastos",register_subtitle:"Sueldo por persona + categorías por mes (super, deudas, bencina…)",
      back:"Volver",new_entry:"Nueva transacción",new_entry_help:"Registra sueldos como Ingreso (persona). Registra compras como Gasto (categoría).",
      income:"Ingreso",expense:"Gasto",person:"Persona",add_person:"Agregar persona",category:"Categoría",add_category:"Agregar",
      save:"Guardar",clear:"Limpiar",pro_tip_title:"Pro tip:",pro_tip_body:"Para “cositas ñami”, úsalo como categoría fija y agrega detalles en la nota.",
      people_manage:"Personas (sueldos)",people_manage_help:"Aquí administras quién puede registrar sueldos como ingreso.",
      categories_manage:"Categorías",categories_manage_help:"Supermercado / Deudas / Varias / Bencina / Ñami (y las que quieras agregar).",
      footer_offline:"Funciona offline.",footer_export:"Exporta CSV desde el dashboard si quieres respaldar.",
      add_person_help:"Ejemplo: Pancho, Belén, etc.",name:"Nombre",cancel:"Cancelar",
      no_tx:"Sin transacciones en este mes.",no_cat_yet:"Aún no hay gastos registrados este mes.",no_income_yet:"Aún no hay ingresos (sueldos) este mes.",
      no_most_used:"Aún no hay suficiente información para “más usado”.",
      sug_over_budget:"Te pasaste del presupuesto mensual.",sug_close_budget:"Vas cerca del límite del presupuesto.",sug_ok_budget:"Vas bien respecto al presupuesto.",
      sug_set_budget:"Define un presupuesto mensual para detectar desvíos.",
      sug_top_cat:"Tu categoría con más gasto es:",sug_super_high:"Supermercado está alto respecto a tus ingresos.",
      sug_no_expenses_yet:"Registra tus primeros gastos para ver análisis.",
      sug_debt_track:"Este mes tienes pagos en Deudas por:"
    },
    en:{
      app_title:"Family finances",app_subtitle:"Income by person + expenses by category, per month",
      add_tx:"Add",export_csv:"Export",import_csv:"Import",
      month_filter:"Month filter",month_filter_help:"Pick a month to see income, expenses, most-used and suggestions.",month:"Month",
      kpi_income:"Income",kpi_expense:"Expenses",kpi_balance:"Balance",kpi_top:"Most used",
      by_category:"Expenses by category",monthly_budget:"Monthly budget (optional)",save_budget:"Save budget",quick_add:"➕ Quick add",
      income_by_person:"Income by person",most_used:"Most used (frequency)",suggestions:"Suggestions",
      transactions:"Transactions (month)",clear_month:"Clear month (local only)",transactions_help:"Tip: record salaries as Income (person) and purchases as Expense (category).",
      date:"Date",type:"Type",who_or_cat:"Person / Category",note:"Note",amount:"Amount",actions:"Actions",
      footer_tip:"Tip:",footer_tip2:"You can export CSV as a backup.",
      register_title:"Income & expense entry",register_subtitle:"Salary per person + categories per month (supermarket, debts, gas…)",
      back:"Back",new_entry:"New transaction",new_entry_help:"Record salaries as Income (person). Record purchases as Expense (category).",
      income:"Income",expense:"Expense",person:"Person",add_person:"Add person",category:"Category",add_category:"Add",
      save:"Save",clear:"Clear",pro_tip_title:"Pro tip:",pro_tip_body:"For “yummy little things”, keep a fixed category and add details in the note.",
      people_manage:"People (salaries)",people_manage_help:"Manage who can record salary income.",
      categories_manage:"Categories",categories_manage_help:"Supermarket / Debts / Misc / Gas / Yummy (and anything you add).",
      footer_offline:"Works offline.",footer_export:"Export CSV from the dashboard for backup.",
      add_person_help:"Example: Pancho, Belén, etc.",name:"Name",cancel:"Cancel",
      no_tx:"No transactions in this month.",no_cat_yet:"No expenses recorded yet for this month.",no_income_yet:"No income recorded yet for this month.",
      no_most_used:"Not enough data for “most used” yet.",
      sug_over_budget:"You exceeded your monthly budget.",sug_close_budget:"You're close to your budget limit.",sug_ok_budget:"You're doing well vs budget.",
      sug_set_budget:"Set a monthly budget to detect overruns.",
      sug_top_cat:"Your top spending category is:",sug_super_high:"Supermarket is high vs your income.",
      sug_no_expenses_yet:"Add your first expenses to unlock analysis.",
      sug_debt_track:"This month you have Debts payments of:"
    }
  };

  const apply=()=>{
    const lang=localStorage.getItem(LS_LANG)||"es";
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>{
      const key=el.getAttribute("data-i18n"); if(!key) return;
      const val=(dict[lang]&&dict[lang][key])?dict[lang][key]:(dict.es[key]||"");
      if(val) el.textContent=val;
    });
    const btnSpeak=document.getElementById("btnSpeak");
    const speakOn=localStorage.getItem("fin_speak")==="1";
    if(btnSpeak) btnSpeak.title=speakOn?(lang==="en"?"Voice: ON":"Lector: ON"):(lang==="en"?"Voice: OFF":"Lector: OFF");
  };
  window.I18N={apply};
  apply();
})();