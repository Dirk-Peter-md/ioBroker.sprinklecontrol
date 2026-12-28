import React, { useState } from 'react';

import {
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    type SxProps,
    Tab,
    Tabs,
    TextField,
    Typography,
} from '@mui/material';

import { Check, Close, ListAlt } from '@mui/icons-material';
import { DialogSelectID, I18n, type AdminConnection, type IobTheme, type ThemeType } from '@iobroker/gui-components';
import sprinkleIcon from '../assets/sprinklecontrol.png';

import {
    METHOD_CONTROL_SM_OPTIONS,
    START_DAY_OPTIONS,
    START_TIME_OPTIONS,
    type SprinkleEntry,
} from './sprinkleDefaults';

interface SprinkleEditDialogProps {
    sprinkler: SprinkleEntry;
    hasAddStartTime: boolean;
    hasWeatherForecast: boolean;
    socket: AdminConnection;
    theme: IobTheme;
    themeType: ThemeType;
    imagePrefix?: string;
    adapterName: string;
    onClose: (updated?: SprinkleEntry) => void;
}

const WEEKDAYS: { key: keyof SprinkleEntry; label: string }[] = [
    { key: 'sun', label: 'Sunday' },
    { key: 'mon', label: 'Monday' },
    { key: 'tue', label: 'Tuesday' },
    { key: 'wed', label: 'Wednesday' },
    { key: 'thur', label: 'Thursday' },
    { key: 'fri', label: 'Friday' },
    { key: 'sat', label: 'Saturday' },
];

const CARD_SX = (isDark: boolean): SxProps => ({
    p: 1.5, // vorher 2.5 (spart oben/unten je 8px pro Karte)
    borderRadius: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: 1.5, // vorher 2.5 (spart 8px zwischen jeder Zeile in der Karte)
    ...(isDark && {
        backgroundColor: '#1a1a1a', // Entspricht der dunkleren Tabellenzeile
        backgroundImage: 'none',
    }),
});

const SECTION_TITLE_SX = {
    fontWeight: 'bold',
    color: 'primary.main',
};

const SUBSECTION_TITLE_SX = {
    fontWeight: 'bold',
    mt: 0.5,
};

export default function SprinkleEditDialog(props: SprinkleEditDialogProps): React.JSX.Element {
    const [tab, setTab] = useState(0);
    const [form, setForm] = useState<SprinkleEntry>(() => ({ ...props.sprinkler }));
    const [selectSmOpen, setSelectSmOpen] = useState(false);

    const isDark = props.themeType === 'dark';

    const update = <K extends keyof SprinkleEntry>(key: K, value: SprinkleEntry[K]): void => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const numVal = (val: string, fallback = 0): number => {
        const parsed = parseFloat(val);
        return Number.isNaN(parsed) ? fallback : parsed;
    };

    const method = form.methodControlSM || 'calculation';
    const showInGreenhouse = method === 'calculation' || props.hasWeatherForecast;
    const showSensor = method === 'bistable' || method === 'analog';
    const showCalculation = method === 'calculation';
    const showNotAnalog = method === 'calculation' || method === 'analog';
    const showAnalog = method === 'analog';
    const showFixDay = method === 'fixDay';

    return (
        <Dialog
            open
            maxWidth="lg"
            fullWidth
            slotProps={{
                paper: {
                    sx: {
                        height: 825, //820,'auto'
                        maxHeight: '98vh', //'95vh',
                        // Optional, falls "lg" (1200px) zu breit und "md" (900px) zu schmal ist:
                        // maxWidth: 1050,
                        ...(isDark && {
                            backgroundColor: '#232323', // Entspricht der helleren Tabellenzeile im Hintergrund
                            backgroundImage: 'none', // Deaktiviert die helle MUI-Elevation-Aufhellung
                        }),
                    },
                },
            }}
            onClose={() => props.onClose()}
        >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 1.5 }}>
                <Box
                    component="img"
                    src={sprinkleIcon}
                    alt={props.adapterName}
                    sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 1,
                        objectFit: 'contain',
                    }}
                />
                <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <Typography
                        variant="h6"
                        component="div"
                        sx={{ fontWeight: 'bold', lineHeight: 1.2 }}
                    >
                        {form.sprinkleName}
                    </Typography>
                    {form.name && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                                fontSize: '0.8rem',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {form.name}
                        </Typography>
                    )}
                </Box>
            </DialogTitle>
            <Tabs
                value={tab}
                onChange={(_e, v: number) => setTab(v)}
                sx={{
                    borderBottom: 1,
                    borderColor: 'divider',
                    px: 3,
                    '& .MuiTab-root': {
                        fontSize: '1rem',
                        fontWeight: 'bold',
                        textTransform: 'none',
                    },
                }}
            >
                <Tab label={I18n.t('Main settings')} />
                <Tab label={I18n.t('Pump settings')} />
            </Tabs>
            <DialogContent dividers>
                {tab === 0 && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* Rahmen 1: Bewässerungseinstellungen */}
                        <Paper
                            variant="outlined"
                            sx={CARD_SX(isDark)}
                        >
                            <Typography
                                variant="subtitle1"
                                sx={SECTION_TITLE_SX}
                            >
                                {I18n.t('Irrigation settings')}
                            </Typography>
                            <Grid
                                container
                                spacing={2}
                            >
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <FormControl
                                        fullWidth
                                        variant="standard"
                                    >
                                        <InputLabel>{I18n.t('Selection of start time')}</InputLabel>
                                        <Select
                                            value={form.startTimeSelection || 'firstStartTime'}
                                            onChange={e => update('startTimeSelection', e.target.value)}
                                        >
                                            {START_TIME_OPTIONS.map(opt => (
                                                <MenuItem
                                                    key={opt.value}
                                                    value={opt.value}
                                                >
                                                    {I18n.t(opt.label)}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>

                            <Grid
                                container
                                spacing={2}
                            >
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <TextField
                                        fullWidth
                                        variant="standard"
                                        type="number"
                                        label={I18n.t('Watering time in min')}
                                        value={form.wateringTime ?? 20}
                                        slotProps={{
                                            htmlInput: { min: 5, max: 90 },
                                            input: {
                                                endAdornment: <InputAdornment position="end">min</InputAdornment>,
                                            },
                                        }}
                                        onChange={e => update('wateringTime', numVal(e.target.value, 20))}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <TextField
                                        fullWidth
                                        variant="standard"
                                        type="number"
                                        label={I18n.t('maximum irrigation extension')}
                                        value={form.wateringAdd ?? 200}
                                        slotProps={{
                                            htmlInput: { min: 100, max: 300, step: 10 },
                                            input: {
                                                endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                            },
                                        }}
                                        onChange={e => update('wateringAdd', numVal(e.target.value, 200))}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <TextField
                                        fullWidth
                                        variant="standard"
                                        type="number"
                                        label={I18n.t('Watering interval off in min')}
                                        value={form.wateringIntervalOff ?? 0}
                                        slotProps={{
                                            htmlInput: { min: 0, max: 30, step: 5 },
                                            input: {
                                                endAdornment: <InputAdornment position="end">min</InputAdornment>,
                                            },
                                        }}
                                        onChange={e => update('wateringIntervalOff', numVal(e.target.value, 0))}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                                    <TextField
                                        fullWidth
                                        variant="standard"
                                        type="number"
                                        label={I18n.t('Watering interval on in min')}
                                        value={form.wateringIntervalOn ?? 0}
                                        slotProps={{
                                            htmlInput: { min: 0, max: 30, step: 5 },
                                            input: {
                                                endAdornment: <InputAdornment position="end">min</InputAdornment>,
                                            },
                                        }}
                                        onChange={e => update('wateringIntervalOn', numVal(e.target.value, 0))}
                                    />
                                </Grid>
                            </Grid>

                            {props.hasAddStartTime && (
                                <>
                                    <Typography
                                        variant="subtitle1"
                                        sx={SUBSECTION_TITLE_SX}
                                    >
                                        {I18n.t('Additional irrigation in case of high evaporation')}
                                    </Typography>
                                    <Grid
                                        container
                                        spacing={2}
                                    >
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                fullWidth
                                                variant="standard"
                                                type="number"
                                                label={I18n.t('Additional watering time in min')}
                                                value={form.addWateringTime ?? 0}
                                                slotProps={{
                                                    htmlInput: { min: 0, max: 90 },
                                                    input: {
                                                        endAdornment: (
                                                            <InputAdornment position="end">min</InputAdornment>
                                                        ),
                                                    },
                                                }}
                                                onChange={e => update('addWateringTime', numVal(e.target.value, 0))}
                                            />
                                        </Grid>
                                        {showAnalog && (
                                            <Grid size={{ xs: 12, sm: 6 }}>
                                                <TextField
                                                    fullWidth
                                                    variant="standard"
                                                    type="number"
                                                    label={I18n.t(
                                                        'Switch-on point (soil moisture) of the additional irrigation valves in %',
                                                    )}
                                                    value={form.addTriggersIrrigation ?? 50}
                                                    slotProps={{
                                                        htmlInput: { min: 5, max: form.triggersIrrigation ?? 80 },
                                                        input: {
                                                            endAdornment: (
                                                                <InputAdornment position="end">%</InputAdornment>
                                                            ),
                                                        },
                                                    }}
                                                    onChange={e =>
                                                        update('addTriggersIrrigation', numVal(e.target.value, 50))
                                                    }
                                                />
                                            </Grid>
                                        )}
                                    </Grid>
                                </>
                            )}
                        </Paper>

                        {/* Rahmen 2: Einschaltpunkt & alle restlichen Einstellungen */}
                        <Paper
                            variant="outlined"
                            sx={CARD_SX(isDark)}
                        >
                            <Typography
                                variant="subtitle1"
                                sx={SECTION_TITLE_SX}
                            >
                                {I18n.t('Switch-on point for watering')}
                            </Typography>
                            <Grid
                                container
                                spacing={2}
                                sx={{ alignItems: 'center' }}
                            >
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <FormControl
                                        fullWidth
                                        variant="standard"
                                    >
                                        <InputLabel>{I18n.t('Method of controlling soil moisture')}</InputLabel>
                                        <Select
                                            value={method}
                                            onChange={e => update('methodControlSM', e.target.value)}
                                        >
                                            {METHOD_CONTROL_SM_OPTIONS.map(opt => (
                                                <MenuItem
                                                    key={opt.value}
                                                    value={opt.value}
                                                >
                                                    {I18n.t(opt.label)}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                {showInGreenhouse && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={Boolean(form.inGreenhouse)}
                                                    onChange={e => update('inGreenhouse', e.target.checked)}
                                                />
                                            }
                                            label={I18n.t('Sensor in the greenhouse')}
                                        />
                                    </Grid>
                                )}
                            </Grid>

                            {showSensor && (
                                <TextField
                                    fullWidth
                                    variant="standard"
                                    label={I18n.t('Soil moisture sensor')}
                                    value={form.triggerSM || ''}
                                    onChange={e => update('triggerSM', e.target.value.trim())}
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => setSelectSmOpen(true)}
                                                    >
                                                        <ListAlt fontSize="small" />
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                            )}

                            {(showNotAnalog || showCalculation) && (
                                <Grid
                                    container
                                    spacing={2}
                                    sx={{ alignItems: 'center' }}
                                >
                                    {showNotAnalog && (
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                fullWidth
                                                variant="standard"
                                                type="number"
                                                label={I18n.t(
                                                    'Switch-on point (soil moisture) of the irrigation valves in %',
                                                )}
                                                value={form.triggersIrrigation ?? 50}
                                                slotProps={{
                                                    htmlInput: { min: 30, max: 80 },
                                                    input: {
                                                        endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                                    },
                                                }}
                                                onChange={e => update('triggersIrrigation', numVal(e.target.value, 50))}
                                            />
                                        </Grid>
                                    )}
                                    {showCalculation && (
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={Boolean(form.endIrrigation)}
                                                        onChange={e => update('endIrrigation', e.target.checked)}
                                                    />
                                                }
                                                label={I18n.t('after irrigation = 100')}
                                            />
                                        </Grid>
                                    )}
                                </Grid>
                            )}

                            {showCalculation && (
                                <>
                                    <Typography
                                        variant="subtitle1"
                                        sx={SUBSECTION_TITLE_SX}
                                    >
                                        {I18n.t('maximum soil moisture')}
                                    </Typography>
                                    <Grid
                                        container
                                        spacing={2}
                                    >
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                fullWidth
                                                variant="standard"
                                                type="number"
                                                label={I18n.t('maximum soil moisture after the irrigation in (mm)')}
                                                value={form.maxSoilMoistureIrrigation ?? 8}
                                                slotProps={{
                                                    htmlInput: { min: 5, max: 20, step: 0.1 },
                                                    input: {
                                                        endAdornment: (
                                                            <InputAdornment position="end">mm</InputAdornment>
                                                        ),
                                                    },
                                                }}
                                                onChange={e =>
                                                    update('maxSoilMoistureIrrigation', numVal(e.target.value, 8))
                                                }
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                fullWidth
                                                variant="standard"
                                                type="number"
                                                label={I18n.t('maximum soil moisture after the rain in (%)')}
                                                value={form.maxSoilMoistureRainPct ?? 120}
                                                slotProps={{
                                                    htmlInput: { min: 100, max: 200, step: 1 },
                                                    input: {
                                                        endAdornment: <InputAdornment position="end">%</InputAdornment>,
                                                    },
                                                }}
                                                onChange={e =>
                                                    update('maxSoilMoistureRainPct', numVal(e.target.value, 120))
                                                }
                                            />
                                        </Grid>
                                    </Grid>
                                </>
                            )}

                            {showAnalog && (
                                <>
                                    <Typography
                                        variant="subtitle1"
                                        sx={SUBSECTION_TITLE_SX}
                                    >
                                        {I18n.t('Configuration of the analog soil moisture sensor')}
                                    </Typography>
                                    <Grid
                                        container
                                        spacing={2}
                                    >
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                fullWidth
                                                variant="standard"
                                                type="number"
                                                label={I18n.t(
                                                    'analog soil moisture sensor at 0 percent (sensor in the air)',
                                                )}
                                                value={form.analogZPct ?? 0}
                                                onChange={e => update('analogZPct', numVal(e.target.value, 0))}
                                            />
                                        </Grid>
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <TextField
                                                fullWidth
                                                variant="standard"
                                                type="number"
                                                label={I18n.t(
                                                    'analog soil moisture sensor at 100 percent (sensor in the water)',
                                                )}
                                                value={form.analogOHPct ?? 100}
                                                onChange={e => update('analogOHPct', numVal(e.target.value, 100))}
                                            />
                                        </Grid>
                                    </Grid>
                                </>
                            )}

                            {showFixDay && (
                                <>
                                    <Typography
                                        variant="subtitle1"
                                        sx={SUBSECTION_TITLE_SX}
                                    >
                                        {I18n.t('Start on fixed days (without sensors)')}
                                    </Typography>
                                    <Grid
                                        container
                                        spacing={2}
                                    >
                                        <Grid size={{ xs: 12, sm: 6 }}>
                                            <FormControl
                                                fullWidth
                                                variant="standard"
                                            >
                                                <InputLabel>
                                                    {I18n.t('Selection of watering days in the week')}
                                                </InputLabel>
                                                <Select
                                                    value={form.startDay || 'threeRd'}
                                                    onChange={e => update('startDay', e.target.value)}
                                                >
                                                    {START_DAY_OPTIONS.map(opt => (
                                                        <MenuItem
                                                            key={opt.value}
                                                            value={opt.value}
                                                        >
                                                            {I18n.t(opt.label)}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                    {form.startDay === 'fixDay' && (
                                        <Box sx={{ mt: 1 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ mb: 1 }}
                                            >
                                                {I18n.t('Tick the days of the week you want')}
                                            </Typography>
                                            <Box
                                                sx={{
                                                    display: 'grid',
                                                    gridTemplateColumns: { xs: 'repeat(4, 1fr)', sm: 'repeat(7, 1fr)' },
                                                    gap: 1,
                                                }}
                                            >
                                                {WEEKDAYS.map(day => (
                                                    <FormControlLabel
                                                        key={day.key}
                                                        labelPlacement="top"
                                                        sx={{ m: 0 }}
                                                        control={
                                                            <Checkbox
                                                                checked={Boolean(form[day.key])}
                                                                onChange={e => update(day.key, e.target.checked)}
                                                            />
                                                        }
                                                        label={I18n.t(day.label)}
                                                    />
                                                ))}
                                            </Box>
                                        </Box>
                                    )}
                                </>
                            )}
                        </Paper>
                    </Box>
                )}

                {tab === 1 && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <Paper
                            variant="outlined"
                            sx={CARD_SX(isDark)}
                        >
                            <Typography
                                variant="subtitle1"
                                sx={SECTION_TITLE_SX}
                            >
                                {I18n.t('Sprinkler consumption')}
                            </Typography>
                            <Grid
                                container
                                spacing={2}
                                sx={{ alignItems: 'center' }}
                            >
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <TextField
                                        fullWidth
                                        variant="standard"
                                        type="number"
                                        label={I18n.t('Flow amount in l/h')}
                                        value={form.pipeFlow ?? 700}
                                        slotProps={{
                                            htmlInput: { min: 200, max: 3000, step: 50 },
                                            input: {
                                                endAdornment: <InputAdornment position="end">l/h</InputAdornment>,
                                            },
                                        }}
                                        onChange={e => update('pipeFlow', numVal(e.target.value, 700))}
                                    />
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={Boolean(form.booster)}
                                                onChange={e => update('booster', e.target.checked)}
                                            />
                                        }
                                        label={I18n.t('Booster')}
                                    />
                                </Grid>
                            </Grid>
                        </Paper>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Check />}
                    onClick={() => props.onClose(form)}
                >
                    {I18n.t('Ok')}
                </Button>
                <Button
                    variant="outlined"
                    startIcon={<Close />}
                    onClick={() => props.onClose()}
                >
                    {I18n.t('Cancel')}
                </Button>
            </DialogActions>

            {selectSmOpen && (
                <DialogSelectID
                    imagePrefix={props.imagePrefix ?? '../..'}
                    dialogName={`admin.${props.adapterName}`}
                    themeType={props.themeType}
                    theme={props.theme}
                    socket={props.socket}
                    types={['state']}
                    selected={form.triggerSM || ''}
                    onClose={() => setSelectSmOpen(false)}
                    onOk={selected => {
                        const id = Array.isArray(selected) ? selected[0] : selected;
                        setSelectSmOpen(false);
                        if (id) {
                            update('triggerSM', id);
                        }
                    }}
                />
            )}
        </Dialog>
    );
}
